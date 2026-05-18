"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentOperator } from "@/lib/auth/operator";
import { canAdjustEstoque, canManageEstoque } from "@/lib/auth/permissions";
import { logEvent } from "@/lib/audit";

type ActionResult<T = unknown> = { ok: true; data: T } | { ok: false; error: string };

const CATEGORIAS = ["ALMOXARIFADO", "INGREDIENTES", "LIMPEZA"] as const;
const UNIDADES = ["GALAO", "SACO_25KG", "UNIDADE"] as const;

const upsertSchema = z.object({
  id: z.string().optional(),
  nome: z.string().trim().min(1, "Informe o nome").max(80),
  categoria: z.enum(CATEGORIAS),
  unidade: z.enum(UNIDADES),
  quantidade: z.coerce.number().min(0),
  estoqueMinimo: z.coerce.number().min(0).optional(),
  observacoes: z.string().trim().max(280).nullable().optional(),
});
export type UpsertItemEstoqueInput = z.infer<typeof upsertSchema>;

export async function upsertItemEstoqueAction(input: UpsertItemEstoqueInput): Promise<ActionResult<{ id: string }>> {
  const s = await getCurrentOperator();
  if (!s) return { ok: false, error: "Sessão expirada." };
  if (!canManageEstoque(s.role)) return { ok: false, error: "Sem permissão." };

  const parsed = upsertSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Inválido" };
  const d = parsed.data;

  try {
    const data = {
      nome: d.nome,
      categoria: d.categoria,
      unidade: d.unidade,
      quantidade: d.quantidade,
      estoqueMinimo: d.estoqueMinimo ?? 0,
      observacoes: d.observacoes ?? null,
    };
    const item = d.id
      ? await db.itemEstoque.update({ where: { id: d.id }, data, select: { id: true } })
      : await db.itemEstoque.create({ data, select: { id: true } });
    await logEvent({
      type: "ESTOQUE_UPSERTED",
      operatorId: s.operatorId,
      actor: s.name,
      payload: {
        itemId: item.id,
        op: d.id ? "update" : "create",
        nome: d.nome,
        categoria: d.categoria,
        unidade: d.unidade,
        quantidade: d.quantidade,
        estoqueMinimo: d.estoqueMinimo ?? 0,
      },
    });
    revalidatePath("/estoque");
    return { ok: true, data: { id: item.id } };
  } catch (err) {
    if (typeof err === "object" && err && (err as { code?: string }).code === "P2002") {
      return { ok: false, error: "Já existe item com esse nome nessa categoria." };
    }
    console.error("[upsertItemEstoque]", err);
    return { ok: false, error: "Falha ao salvar." };
  }
}

export async function adjustEstoqueAction(id: string, delta: number): Promise<ActionResult<{ quantidade: number }>> {
  const s = await getCurrentOperator();
  if (!s) return { ok: false, error: "Sessão expirada." };
  if (!canAdjustEstoque(s.role)) return { ok: false, error: "Sem permissão." };
  if (!Number.isFinite(delta) || delta === 0) return { ok: false, error: "Delta inválido." };

  try {
    const item = await db.itemEstoque.findUnique({
      where: { id },
      select: { nome: true, categoria: true, quantidade: true },
    });
    if (!item) return { ok: false, error: "Item não encontrado." };
    const antes = Number(item.quantidade);
    const novo = Math.max(0, antes + delta);
    const upd = await db.itemEstoque.update({
      where: { id },
      data: { quantidade: novo },
      select: { quantidade: true },
    });
    await logEvent({
      type: "ESTOQUE_ADJUSTED",
      operatorId: s.operatorId,
      actor: s.name,
      payload: {
        itemId: id,
        nome: item.nome,
        categoria: item.categoria,
        delta,
        antes,
        depois: Number(upd.quantidade),
      },
    });
    revalidatePath("/estoque");
    return { ok: true, data: { quantidade: Number(upd.quantidade) } };
  } catch (err) {
    console.error("[adjustEstoque]", err);
    return { ok: false, error: "Falha ao ajustar." };
  }
}

export async function toggleItemEstoqueAction(id: string, ativo: boolean): Promise<ActionResult> {
  const s = await getCurrentOperator();
  if (!s) return { ok: false, error: "Sessão expirada." };
  if (!canManageEstoque(s.role)) return { ok: false, error: "Sem permissão." };
  await db.itemEstoque.update({ where: { id }, data: { ativo } });
  revalidatePath("/estoque");
  return { ok: true, data: null };
}
