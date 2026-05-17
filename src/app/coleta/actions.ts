"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { startOfDay } from "date-fns";
import { db } from "@/lib/db";
import { getCurrentOperator } from "@/lib/auth/operator";
import { canRegisterColeta } from "@/lib/auth/permissions";
import { logEvent } from "@/lib/audit";

type ActionResult<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; error: string };

const upsertSchema = z.object({
  produtorId: z.string().min(1),
  periodo: z.enum(["MANHA", "TARDE", "NOITE"]),
  litros: z.coerce.number().nonnegative().max(99999),
  observacao: z.string().max(280).optional().nullable(),
  clientId: z.string().min(8).max(40).optional(),
});

export type UpsertColetaInput = z.infer<typeof upsertSchema>;

/**
 * Upsert por (produtorId, data=hoje, periodo).
 * Se litros == 0 → deleta a coleta existente (limpa input no chão de fábrica).
 */
export async function upsertColetaAction(
  input: UpsertColetaInput
): Promise<ActionResult<{ id: string | null; deleted?: true }>> {
  const session = await getCurrentOperator();
  if (!session) return { ok: false, error: "Sessão expirada." };
  if (!canRegisterColeta(session.role)) return { ok: false, error: "Sem permissão." };

  const parsed = upsertSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }
  const data = parsed.data;

  // Busca o produtor pra puxar a linha (snapshot)
  const produtor = await db.produtor.findUnique({
    where: { id: data.produtorId },
    select: { id: true, linhaId: true, ativo: true },
  });
  if (!produtor || !produtor.ativo) return { ok: false, error: "Produtor não encontrado ou inativo." };

  const today = startOfDay(new Date());

  // Litros = 0 → deleta se houver registro do dia/período
  if (data.litros === 0) {
    const existing = await db.coleta.findUnique({
      where: {
        produtorId_data_periodo: {
          produtorId: produtor.id,
          data: today,
          periodo: data.periodo,
        },
      },
      select: { id: true },
    });
    if (existing) {
      await db.coleta.delete({ where: { id: existing.id } });
      await logEvent({
        type: "COLETA_DELETED",
        operatorId: session.operatorId,
        actor: session.name,
        payload: { coletaId: existing.id, produtorId: produtor.id, periodo: data.periodo },
      });
      revalidatePath("/dashboard/coleta");
      revalidatePath("/coleta");
      return { ok: true, data: { id: null, deleted: true } };
    }
    return { ok: true, data: { id: null } };
  }

  try {
    const coleta = await db.coleta.upsert({
      where: {
        produtorId_data_periodo: {
          produtorId: produtor.id,
          data: today,
          periodo: data.periodo,
        },
      },
      update: {
        litros: data.litros,
        observacao: data.observacao ?? null,
        operator: session.name,
        operatorId: session.operatorId,
      },
      create: {
        produtorId: produtor.id,
        linhaId: produtor.linhaId,
        data: today,
        periodo: data.periodo,
        litros: data.litros,
        observacao: data.observacao ?? null,
        operator: session.name,
        operatorId: session.operatorId,
        clientId: data.clientId ?? null,
      },
      select: { id: true },
    });

    await logEvent({
      type: "COLETA_UPSERTED",
      operatorId: session.operatorId,
      actor: session.name,
      payload: {
        coletaId: coleta.id,
        produtorId: produtor.id,
        periodo: data.periodo,
        litros: data.litros,
      },
    });

    revalidatePath("/dashboard/coleta");
    revalidatePath("/coleta");
    return { ok: true, data: { id: coleta.id } };
  } catch (err) {
    console.error("[upsertColeta]", err);
    return { ok: false, error: "Falha ao salvar." };
  }
}

// ─── Listar produtores de uma linha (server action chamada do client) ───────

export async function listProdutoresDaLinhaAction(linhaId: string) {
  const session = await getCurrentOperator();
  if (!session) return [];
  return db.produtor.findMany({
    where: { linhaId, ativo: true },
    orderBy: { nome: "asc" },
    select: { id: true, nome: true, observacoes: true },
  });
}

export async function listColetasHojeAction(
  produtorIds: string[]
): Promise<Record<string, { MANHA?: number; TARDE?: number; NOITE?: number }>> {
  const session = await getCurrentOperator();
  if (!session) return {};
  if (produtorIds.length === 0) return {};
  const today = startOfDay(new Date());
  const rows = await db.coleta.findMany({
    where: { produtorId: { in: produtorIds }, data: { gte: today } },
    select: { produtorId: true, periodo: true, litros: true },
  });
  const out: Record<string, { MANHA?: number; TARDE?: number; NOITE?: number }> = {};
  for (const r of rows) {
    out[r.produtorId] ??= {};
    out[r.produtorId]![r.periodo] = Number(r.litros);
  }
  return out;
}
