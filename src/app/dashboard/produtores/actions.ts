"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentOperator } from "@/lib/auth/operator";
import { canManageColetaCatalog } from "@/lib/auth/permissions";
import { logEvent } from "@/lib/audit";

type ActionResult<T = unknown> = { ok: true; data: T } | { ok: false; error: string };

const inputSchema = z.object({
  id: z.string().optional(),
  nome: z.string().trim().min(1, "Informe o nome").max(80),
  linhaId: z.string().min(1, "Selecione a linha"),
  observacoes: z.string().trim().max(280).nullable().optional(),
  ativo: z.boolean().optional(),
});

export type UpsertProdutorInput = z.infer<typeof inputSchema>;

export async function upsertProdutorAction(
  input: UpsertProdutorInput
): Promise<ActionResult<{ id: string }>> {
  const session = await getCurrentOperator();
  if (!session) return { ok: false, error: "Sessão expirada." };
  if (!canManageColetaCatalog(session.role)) return { ok: false, error: "Sem permissão." };

  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  const data = parsed.data;

  try {
    if (data.id) {
      const p = await db.produtor.update({
        where: { id: data.id },
        data: {
          nome: data.nome,
          linhaId: data.linhaId,
          observacoes: data.observacoes ?? null,
          ...(typeof data.ativo === "boolean" ? { ativo: data.ativo } : {}),
        },
        select: { id: true, nome: true },
      });
      await logEvent({
        type: "PRODUTOR_UPDATED",
        operatorId: session.operatorId,
        actor: session.name,
        payload: { id: p.id, nome: p.nome, changes: data },
      });
      revalidatePath("/dashboard/produtores");
      revalidatePath("/coleta");
      return { ok: true, data: { id: p.id } };
    }

    const p = await db.produtor.create({
      data: {
        nome: data.nome,
        linhaId: data.linhaId,
        observacoes: data.observacoes ?? null,
      },
      select: { id: true, nome: true },
    });
    await logEvent({
      type: "PRODUTOR_CREATED",
      operatorId: session.operatorId,
      actor: session.name,
      payload: { id: p.id, nome: p.nome, linhaId: data.linhaId },
    });
    revalidatePath("/dashboard/produtores");
    revalidatePath("/coleta");
    return { ok: true, data: { id: p.id } };
  } catch (err) {
    if (typeof err === "object" && err && (err as { code?: string }).code === "P2002") {
      return { ok: false, error: "Já existe um produtor com esse nome nesta linha." };
    }
    console.error("[upsertProdutor]", err);
    return { ok: false, error: "Falha ao salvar." };
  }
}

export async function toggleProdutorAction(id: string, ativo: boolean): Promise<ActionResult> {
  const session = await getCurrentOperator();
  if (!session) return { ok: false, error: "Sessão expirada." };
  if (!canManageColetaCatalog(session.role)) return { ok: false, error: "Sem permissão." };

  const p = await db.produtor.update({
    where: { id },
    data: { ativo },
    select: { id: true, nome: true },
  });
  await logEvent({
    type: "PRODUTOR_UPDATED",
    operatorId: session.operatorId,
    actor: session.name,
    payload: { id: p.id, nome: p.nome, ativo },
  });
  revalidatePath("/dashboard/produtores");
  revalidatePath("/coleta");
  return { ok: true, data: null };
}
