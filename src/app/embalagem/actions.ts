"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { findProduct } from "@/lib/constants/products";
import { getCurrentOperator } from "@/lib/auth/operator";
import { logEvent } from "@/lib/audit";

// ─── Schema de entrada ───────────────────────────────────────────────────────

const baseSchema = z.object({
  productSlug: z.string().min(1),
  notes: z.string().max(280).optional(),
  clientId: z.string().min(8).max(40).optional(),  // idempotência offline
});

const pieceSchema = baseSchema.extend({
  type: z.literal("PIECE"),
  quantity: z.coerce.number().int().positive("Quantidade deve ser > 0"),
});

const weightSchema = baseSchema.extend({
  type: z.literal("WEIGHT"),
  weightKg: z.coerce.number().positive("Peso deve ser > 0"),
});

const packagedSchema = baseSchema.extend({
  type: z.literal("WEIGHT_PACKAGED"),
  packageSize: z.coerce.number().int().positive(),
  packageQty: z.coerce.number().int().positive("Quantidade deve ser > 0"),
});

const entrySchema = z.discriminatedUnion("type", [pieceSchema, weightSchema, packagedSchema]);

export type CreateEntryInput = z.infer<typeof entrySchema>;

export type ActionResult<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; error: string };

// ─── createEntry ─────────────────────────────────────────────────────────────

export async function createEntry(input: CreateEntryInput): Promise<ActionResult<{ id: string }>> {
  const session = await getCurrentOperator();
  if (!session) return { ok: false, error: "Sessão expirada. Faça login novamente." };

  const parsed = entrySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const data = parsed.data;
  const product = findProduct(data.productSlug);
  if (!product) return { ok: false, error: "Produto desconhecido" };
  if (product.type !== data.type) return { ok: false, error: "Tipo de medida não confere" };

  // Idempotência: se já existe entry com mesmo clientId, no-op
  if (data.clientId) {
    const existing = await db.productionEntry.findUnique({
      where: { clientId: data.clientId },
      select: { id: true },
    });
    if (existing) {
      return { ok: true, data: existing };
    }
  }

  try {
    let weightKg: number | null = null;
    let quantity: number | null = null;
    let packageSize: number | null = null;

    switch (data.type) {
      case "PIECE":
        quantity = data.quantity;
        break;
      case "WEIGHT":
        weightKg = data.weightKg;
        break;
      case "WEIGHT_PACKAGED":
        packageSize = data.packageSize;
        quantity = data.packageQty;
        weightKg = (data.packageSize * data.packageQty) / 1000;
        break;
    }

    const entry = await db.productionEntry.create({
      data: {
        clientId: data.clientId ?? null,
        productSlug: product.slug,
        productName: product.name,
        type: data.type,
        quantity,
        weightKg,
        packageSize,
        operator: session.name,
        operatorId: session.operatorId,
        notes: data.notes?.trim() || null,
      },
      select: { id: true },
    });

    await logEvent({
      type: "ENTRY_CREATED",
      operatorId: session.operatorId,
      actor: session.name,
      payload: {
        entryId: entry.id,
        product: product.slug,
        type: data.type,
        quantity,
        weightKg,
        packageSize,
      },
    });

    revalidatePath("/embalagem");
    revalidatePath("/dashboard");
    revalidatePath("/tv");
    return { ok: true, data: entry };
  } catch (err) {
    // Race do replay: dois clients enviaram o mesmo clientId simultaneamente.
    // O segundo bate em Unique constraint — tratamos como no-op idempotente.
    if (data.clientId && isPrismaUniqueError(err)) {
      const existing = await db.productionEntry.findUnique({
        where: { clientId: data.clientId },
        select: { id: true },
      });
      if (existing) return { ok: true, data: existing };
    }
    console.error("[createEntry] ", err);
    return { ok: false, error: "Falha ao salvar. Tente novamente." };
  }
}

function isPrismaUniqueError(e: unknown): boolean {
  if (typeof e !== "object" || e === null) return false;
  const code = (e as { code?: string }).code;
  return code === "P2002";
}

// ─── deleteEntry ─────────────────────────────────────────────────────────────

export async function deleteEntry(id: string): Promise<ActionResult> {
  const session = await getCurrentOperator();
  if (!session) return { ok: false, error: "Sessão expirada." };

  try {
    const entry = await db.productionEntry.delete({
      where: { id },
      select: { id: true, productName: true, type: true, quantity: true, weightKg: true, packageSize: true },
    });

    await logEvent({
      type: "ENTRY_DELETED",
      operatorId: session.operatorId,
      actor: session.name,
      payload: {
        entryId: entry.id,
        product: entry.productName,
        type: entry.type,
        quantity: entry.quantity,
        weightKg: entry.weightKg ? Number(entry.weightKg) : null,
        packageSize: entry.packageSize,
      },
    });

    revalidatePath("/embalagem");
    revalidatePath("/dashboard");
    revalidatePath("/tv");
    return { ok: true, data: null };
  } catch (err) {
    console.error("[deleteEntry] ", err);
    return { ok: false, error: "Não foi possível desfazer." };
  }
}

// ─── listRecentEntries ───────────────────────────────────────────────────────

export async function listRecentEntries(limit = 12) {
  try {
    return await db.productionEntry.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  } catch (err) {
    console.error("[listRecentEntries] ", err);
    return [];
  }
}

export async function getTodayTotals() {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const entries = await db.productionEntry.findMany({
      where: { createdAt: { gte: startOfDay } },
      select: { type: true, quantity: true, weightKg: true },
    });

    let totalPieces = 0;
    let totalWeightKg = 0;
    for (const e of entries) {
      if (e.type === "PIECE") totalPieces += e.quantity ?? 0;
      if (e.weightKg != null) totalWeightKg += Number(e.weightKg);
    }
    return { count: entries.length, totalPieces, totalWeightKg };
  } catch {
    return { count: 0, totalPieces: 0, totalWeightKg: 0 };
  }
}
