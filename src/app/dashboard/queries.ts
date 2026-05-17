import { db } from "@/lib/db";
import { startOfDay, subDays, subHours, format } from "date-fns";
import type { MeasurementType } from "@prisma/client";

const decimal = (v: unknown) => (v == null ? 0 : Number(v));

// ─── Overview totals (hoje vs ontem) ─────────────────────────────────────────

export async function getOverviewStats() {
  const today = startOfDay(new Date());
  const yesterday = startOfDay(subDays(new Date(), 1));
  const weekAgo = startOfDay(subDays(new Date(), 7));
  const monthAgo = startOfDay(subDays(new Date(), 30));

  const [todayRows, yesterdayRows, weekRows, monthRows] = await Promise.all([
    db.productionEntry.findMany({
      where: { createdAt: { gte: today } },
      select: { type: true, quantity: true, weightKg: true, operator: true },
    }),
    db.productionEntry.findMany({
      where: { createdAt: { gte: yesterday, lt: today } },
      select: { type: true, quantity: true, weightKg: true, operator: true },
    }),
    db.productionEntry.aggregate({
      where: { createdAt: { gte: weekAgo } },
      _sum: { weightKg: true },
      _count: true,
    }),
    db.productionEntry.aggregate({
      where: { createdAt: { gte: monthAgo } },
      _sum: { weightKg: true },
      _count: true,
    }),
  ]);

  const agg = (rows: { type: MeasurementType; quantity: number | null; weightKg: unknown; operator: string }[]) => {
    let pieces = 0;
    let kg = 0;
    const ops = new Set<string>();
    for (const r of rows) {
      if (r.type === "PIECE") pieces += r.quantity ?? 0;
      kg += decimal(r.weightKg);
      ops.add(r.operator);
    }
    return { entries: rows.length, pieces, kg, operators: ops.size };
  };

  return {
    today: agg(todayRows),
    yesterday: agg(yesterdayRows),
    week: { entries: weekRows._count, kg: decimal(weekRows._sum.weightKg) },
    month: { entries: monthRows._count, kg: decimal(monthRows._sum.weightKg) },
  };
}

// ─── Timeline de produção das últimas N horas (buckets de 1h) ────────────────

export type TimelinePoint = {
  hour: string;
  kg: number;
  pieces: number;
  count: number;
};

export async function getHourlyTimeline(hours = 24): Promise<TimelinePoint[]> {
  const since = subHours(new Date(), hours);
  const rows = await db.productionEntry.findMany({
    where: { createdAt: { gte: since } },
    select: { type: true, quantity: true, weightKg: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  // Inicializa buckets de hora cheia
  const buckets = new Map<string, TimelinePoint>();
  const start = subHours(new Date(), hours - 1);
  start.setMinutes(0, 0, 0);
  for (let i = 0; i < hours; i++) {
    const d = new Date(start);
    d.setHours(d.getHours() + i);
    const key = format(d, "HH:00");
    buckets.set(key, { hour: key, kg: 0, pieces: 0, count: 0 });
  }

  for (const r of rows) {
    const key = format(r.createdAt, "HH:00");
    const b = buckets.get(key);
    if (!b) continue;
    b.kg += decimal(r.weightKg);
    if (r.type === "PIECE") b.pieces += r.quantity ?? 0;
    b.count += 1;
  }

  return Array.from(buckets.values());
}

// ─── Top produtos do dia ─────────────────────────────────────────────────────

export type TopProduct = {
  slug: string;
  name: string;
  count: number;
  pieces: number;
  kg: number;
};

export async function getTopProducts(limit = 5, days = 1): Promise<TopProduct[]> {
  const since = startOfDay(subDays(new Date(), days - 1));
  const rows = await db.productionEntry.findMany({
    where: { createdAt: { gte: since } },
    select: { productSlug: true, productName: true, type: true, quantity: true, weightKg: true },
  });

  const map = new Map<string, TopProduct>();
  for (const r of rows) {
    const cur = map.get(r.productSlug) ?? {
      slug: r.productSlug,
      name: r.productName,
      count: 0,
      pieces: 0,
      kg: 0,
    };
    cur.count += 1;
    if (r.type === "PIECE") cur.pieces += r.quantity ?? 0;
    cur.kg += decimal(r.weightKg);
    map.set(r.productSlug, cur);
  }

  return Array.from(map.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

// ─── Distribuição por tipo de medida ─────────────────────────────────────────

export type DistributionSlice = {
  type: MeasurementType;
  label: string;
  count: number;
};

const TYPE_LABEL: Record<MeasurementType, string> = {
  PIECE: "Peça",
  WEIGHT: "Peso",
  WEIGHT_PACKAGED: "Pacote",
};

export async function getDistribution(days = 7): Promise<DistributionSlice[]> {
  const since = startOfDay(subDays(new Date(), days - 1));
  const grouped = await db.productionEntry.groupBy({
    by: ["type"],
    where: { createdAt: { gte: since } },
    _count: true,
  });

  const all: MeasurementType[] = ["PIECE", "WEIGHT", "WEIGHT_PACKAGED"];
  return all.map((type) => {
    const found = grouped.find((g) => g.type === type);
    return { type, label: TYPE_LABEL[type], count: found?._count ?? 0 };
  });
}

// ─── Atividade recente ───────────────────────────────────────────────────────

export async function getRecentActivity(limit = 8) {
  return db.productionEntry.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}
