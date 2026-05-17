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
  motorista: z.string().trim().max(80).nullable().optional(),
  ativa: z.boolean().optional(),
});

export type UpsertLinhaInput = z.infer<typeof inputSchema>;

export async function upsertLinhaAction(input: UpsertLinhaInput): Promise<ActionResult<{ id: string }>> {
  const session = await getCurrentOperator();
  if (!session) return { ok: false, error: "Sessão expirada." };
  if (!canManageColetaCatalog(session.role)) return { ok: false, error: "Sem permissão." };

  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  const data = parsed.data;

  try {
    if (data.id) {
      const l = await db.linha.update({
        where: { id: data.id },
        data: {
          nome: data.nome,
          motorista: data.motorista ?? null,
          ...(typeof data.ativa === "boolean" ? { ativa: data.ativa } : {}),
        },
        select: { id: true, nome: true },
      });
      await logEvent({
        type: "LINHA_UPDATED",
        operatorId: session.operatorId,
        actor: session.name,
        payload: { id: l.id, nome: l.nome, changes: data },
      });
      revalidatePath("/dashboard/linhas");
      revalidatePath("/coleta");
      return { ok: true, data: { id: l.id } };
    }

    const l = await db.linha.create({
      data: {
        nome: data.nome,
        motorista: data.motorista ?? null,
      },
      select: { id: true, nome: true },
    });
    await logEvent({
      type: "LINHA_CREATED",
      operatorId: session.operatorId,
      actor: session.name,
      payload: { id: l.id, nome: l.nome },
    });
    revalidatePath("/dashboard/linhas");
    revalidatePath("/coleta");
    return { ok: true, data: { id: l.id } };
  } catch (err) {
    if (typeof err === "object" && err && (err as { code?: string }).code === "P2002") {
      return { ok: false, error: "Já existe uma linha com esse nome." };
    }
    console.error("[upsertLinha]", err);
    return { ok: false, error: "Falha ao salvar." };
  }
}

export async function toggleLinhaAction(id: string, ativa: boolean): Promise<ActionResult> {
  const session = await getCurrentOperator();
  if (!session) return { ok: false, error: "Sessão expirada." };
  if (!canManageColetaCatalog(session.role)) return { ok: false, error: "Sem permissão." };

  const l = await db.linha.update({
    where: { id },
    data: { ativa },
    select: { id: true, nome: true },
  });
  await logEvent({
    type: "LINHA_UPDATED",
    operatorId: session.operatorId,
    actor: session.name,
    payload: { id: l.id, nome: l.nome, ativa },
  });
  revalidatePath("/dashboard/linhas");
  revalidatePath("/coleta");
  return { ok: true, data: null };
}
