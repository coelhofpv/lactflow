import { db } from "@/lib/db";
import {
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  format,
  eachDayOfInterval,
  eachMonthOfInterval,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import type {
  ReportData,
  ReportPeriod,
  ReportByProduct,
  ReportByOperator,
  ReportByDay,
  ReportByMonth,
} from "./types";

const dec = (v: unknown) => (v == null ? 0 : Number(v));

function periodRange(period: ReportPeriod, ref: Date = new Date()) {
  switch (period) {
    case "daily":
      return {
        start: startOfDay(ref),
        end: endOfDay(ref),
        label: `Diário · ${format(ref, "dd/MM/yyyy", { locale: ptBR })}`,
      };
    case "weekly": {
      const start = startOfWeek(ref, { weekStartsOn: 1, locale: ptBR });
      const end = endOfWeek(ref, { weekStartsOn: 1, locale: ptBR });
      return {
        start,
        end,
        label: `Semanal · ${format(start, "dd/MM", { locale: ptBR })} – ${format(end, "dd/MM/yyyy", { locale: ptBR })}`,
      };
    }
    case "monthly": {
      const start = startOfMonth(ref);
      const end = endOfMonth(ref);
      return {
        start,
        end,
        label: `Mensal · ${format(start, "MMMM 'de' yyyy", { locale: ptBR })}`,
      };
    }
    case "annual": {
      const start = startOfYear(ref);
      const end = endOfYear(ref);
      return {
        start,
        end,
        label: `Anual · ${format(start, "yyyy", { locale: ptBR })}`,
      };
    }
  }
}

export async function getReportData(period: ReportPeriod, ref: Date = new Date()): Promise<ReportData> {
  const { start, end, label } = periodRange(period, ref);

  const entries = await db.productionEntry.findMany({
    where: { createdAt: { gte: start, lte: end } },
    orderBy: { createdAt: "asc" },
  });

  // ── Summary ─────────────────────────────────────────────────────────────
  const opsSet = new Set<string>();
  let pieces = 0;
  let kg = 0;
  for (const e of entries) {
    opsSet.add(e.operator);
    if (e.type === "PIECE") pieces += e.quantity ?? 0;
    kg += dec(e.weightKg);
  }

  // ── byProduct (agrupado por slug) ────────────────────────────────────────
  const productMap = new Map<string, ReportByProduct>();
  for (const e of entries) {
    const cur = productMap.get(e.productSlug) ?? {
      slug: e.productSlug,
      name: e.productName,
      type: e.type,
      count: 0,
      pieces: 0,
      kg: 0,
      packages200: 0,
      packages350: 0,
      packages500: 0,
    };
    cur.count += 1;
    if (e.type === "PIECE") cur.pieces += e.quantity ?? 0;
    cur.kg += dec(e.weightKg);
    if (e.type === "WEIGHT_PACKAGED") {
      const qty = e.quantity ?? 0;
      if (e.packageSize === 200) cur.packages200 += qty;
      if (e.packageSize === 350) cur.packages350 += qty;
      if (e.packageSize === 500) cur.packages500 += qty;
    }
    productMap.set(e.productSlug, cur);
  }

  // ── byOperator ──────────────────────────────────────────────────────────
  const opMap = new Map<string, ReportByOperator>();
  for (const e of entries) {
    const cur = opMap.get(e.operator) ?? { name: e.operator, count: 0, pieces: 0, kg: 0 };
    cur.count += 1;
    if (e.type === "PIECE") cur.pieces += e.quantity ?? 0;
    cur.kg += dec(e.weightKg);
    opMap.set(e.operator, cur);
  }

  // ── byDay / byMonth ─────────────────────────────────────────────────────
  let byDay: ReportByDay[] | undefined;
  let byMonth: ReportByMonth[] | undefined;

  if (period === "weekly" || period === "monthly") {
    const days = eachDayOfInterval({ start, end });
    const dayMap = new Map<string, ReportByDay>();
    for (const d of days) {
      const key = format(d, "yyyy-MM-dd");
      dayMap.set(key, { date: format(d, "dd/MM"), count: 0, pieces: 0, kg: 0 });
    }
    for (const e of entries) {
      const key = format(e.createdAt, "yyyy-MM-dd");
      const b = dayMap.get(key);
      if (!b) continue;
      b.count += 1;
      if (e.type === "PIECE") b.pieces += e.quantity ?? 0;
      b.kg += dec(e.weightKg);
    }
    byDay = Array.from(dayMap.values());
  }

  if (period === "annual") {
    const months = eachMonthOfInterval({ start, end });
    const mMap = new Map<string, ReportByMonth>();
    for (const m of months) {
      const key = format(m, "yyyy-MM");
      mMap.set(key, { month: format(m, "MM/yyyy"), count: 0, pieces: 0, kg: 0 });
    }
    for (const e of entries) {
      const key = format(e.createdAt, "yyyy-MM");
      const b = mMap.get(key);
      if (!b) continue;
      b.count += 1;
      if (e.type === "PIECE") b.pieces += e.quantity ?? 0;
      b.kg += dec(e.weightKg);
    }
    byMonth = Array.from(mMap.values());
  }

  return {
    period,
    periodLabel: label,
    startDate: start,
    endDate: end,
    summary: { entries: entries.length, pieces, kg, operators: opsSet.size },
    byProduct: Array.from(productMap.values()).sort((a, b) => b.count - a.count),
    byOperator: Array.from(opMap.values()).sort((a, b) => b.count - a.count),
    byDay,
    byMonth,
  };
}

// ─── Ranking de operadores para o overview ──────────────────────────────────

export async function getOperatorRanking(days = 1, limit = 8) {
  const since = startOfDay(new Date());
  if (days > 1) since.setDate(since.getDate() - (days - 1));

  const rows = await db.productionEntry.findMany({
    where: { createdAt: { gte: since } },
    select: { operator: true, type: true, quantity: true, weightKg: true },
  });

  const map = new Map<string, ReportByOperator>();
  for (const r of rows) {
    const cur = map.get(r.operator) ?? { name: r.operator, count: 0, pieces: 0, kg: 0 };
    cur.count += 1;
    if (r.type === "PIECE") cur.pieces += r.quantity ?? 0;
    cur.kg += dec(r.weightKg);
    map.set(r.operator, cur);
  }
  return Array.from(map.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}
