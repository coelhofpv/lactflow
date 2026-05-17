import { db } from "@/lib/db";
import { startOfDay, subDays, format, eachDayOfInterval, startOfMonth } from "date-fns";
import { ptBR } from "date-fns/locale";

const dec = (v: unknown): number => (v == null ? 0 : Number(v));

// ─── Overview ────────────────────────────────────────────────────────────────

export async function getColetaOverview() {
  const today = startOfDay(new Date());
  const yesterday = startOfDay(subDays(new Date(), 1));
  const weekAgo = startOfDay(subDays(new Date(), 7));
  const monthStart = startOfMonth(new Date());

  const [todayAgg, yesterdayAgg, weekAgg, monthAgg, linhas, produtores] = await Promise.all([
    db.coleta.aggregate({ where: { data: { gte: today } }, _sum: { litros: true }, _count: true }),
    db.coleta.aggregate({ where: { data: { gte: yesterday, lt: today } }, _sum: { litros: true } }),
    db.coleta.aggregate({ where: { data: { gte: weekAgo } }, _sum: { litros: true } }),
    db.coleta.aggregate({ where: { data: { gte: monthStart } }, _sum: { litros: true }, _count: true }),
    db.linha.count({ where: { ativa: true } }),
    db.produtor.count({ where: { ativo: true } }),
  ]);

  return {
    today: {
      litros: dec(todayAgg._sum.litros),
      coletas: todayAgg._count,
    },
    yesterdayLitros: dec(yesterdayAgg._sum.litros),
    weekLitros: dec(weekAgg._sum.litros),
    monthLitros: dec(monthAgg._sum.litros),
    monthColetas: monthAgg._count,
    linhasAtivas: linhas,
    produtoresAtivos: produtores,
  };
}

// ─── Timeline diária (últimos 14 dias) ───────────────────────────────────────

export type ColetaTimelinePoint = {
  date: string;     // dd/MM
  litros: number;
  coletas: number;
};

export async function getDailyTimeline(days = 14): Promise<ColetaTimelinePoint[]> {
  const start = startOfDay(subDays(new Date(), days - 1));
  const rows = await db.coleta.findMany({
    where: { data: { gte: start } },
    select: { data: true, litros: true },
  });

  const map = new Map<string, ColetaTimelinePoint>();
  for (const d of eachDayOfInterval({ start, end: new Date() })) {
    const key = format(d, "yyyy-MM-dd");
    map.set(key, { date: format(d, "dd/MM", { locale: ptBR }), litros: 0, coletas: 0 });
  }
  for (const r of rows) {
    const key = format(r.data, "yyyy-MM-dd");
    const b = map.get(key);
    if (!b) continue;
    b.litros += dec(r.litros);
    b.coletas += 1;
  }
  return Array.from(map.values());
}

// ─── Ranking por linha (hoje) ────────────────────────────────────────────────

export type LinhaRanking = {
  id: string;
  nome: string;
  motorista: string | null;
  litros: number;
  coletas: number;
};

export async function getLinhasRankingHoje(): Promise<LinhaRanking[]> {
  const today = startOfDay(new Date());
  const grouped = await db.coleta.groupBy({
    by: ["linhaId"],
    where: { data: { gte: today } },
    _sum: { litros: true },
    _count: true,
  });
  const linhas = await db.linha.findMany({
    where: { id: { in: grouped.map((g) => g.linhaId) } },
    select: { id: true, nome: true, motorista: true },
  });
  const out: LinhaRanking[] = grouped.map((g) => {
    const l = linhas.find((x) => x.id === g.linhaId);
    return {
      id: g.linhaId,
      nome: l?.nome ?? "(removida)",
      motorista: l?.motorista ?? null,
      litros: dec(g._sum.litros),
      coletas: g._count,
    };
  });
  return out.sort((a, b) => b.litros - a.litros);
}

// ─── Ranking produtores (período) ────────────────────────────────────────────

export type ProdutorRanking = {
  id: string;
  nome: string;
  linha: string;
  litros: number;
  coletas: number;
};

export async function getProdutoresRanking(days = 7, limit = 10): Promise<ProdutorRanking[]> {
  const start = startOfDay(subDays(new Date(), days - 1));
  const grouped = await db.coleta.groupBy({
    by: ["produtorId"],
    where: { data: { gte: start } },
    _sum: { litros: true },
    _count: true,
    orderBy: { _sum: { litros: "desc" } },
    take: limit,
  });
  const produtores = await db.produtor.findMany({
    where: { id: { in: grouped.map((g) => g.produtorId) } },
    select: { id: true, nome: true, linha: { select: { nome: true } } },
  });
  return grouped.map((g) => {
    const p = produtores.find((x) => x.id === g.produtorId);
    return {
      id: g.produtorId,
      nome: p?.nome ?? "(removido)",
      linha: p?.linha.nome ?? "—",
      litros: dec(g._sum.litros),
      coletas: g._count,
    };
  });
}

// ─── Ranking motoristas (mês) ────────────────────────────────────────────────

export type MotoristaRanking = {
  motorista: string;
  litros: number;
  coletas: number;
};

export async function getMotoristasRankingMes(): Promise<MotoristaRanking[]> {
  const start = startOfMonth(new Date());
  const grouped = await db.coleta.groupBy({
    by: ["linhaId"],
    where: { data: { gte: start } },
    _sum: { litros: true },
    _count: true,
  });
  const linhas = await db.linha.findMany({
    where: { id: { in: grouped.map((g) => g.linhaId) } },
    select: { id: true, motorista: true },
  });
  const motMap = new Map<string, MotoristaRanking>();
  for (const g of grouped) {
    const l = linhas.find((x) => x.id === g.linhaId);
    const nome = l?.motorista?.trim() || "Sem motorista";
    const cur = motMap.get(nome) ?? { motorista: nome, litros: 0, coletas: 0 };
    cur.litros += dec(g._sum.litros);
    cur.coletas += g._count;
    motMap.set(nome, cur);
  }
  return Array.from(motMap.values()).sort((a, b) => b.litros - a.litros);
}

// ─── Helpers para o fluxo de coleta ──────────────────────────────────────────

export async function listLinhasAtivas() {
  return db.linha.findMany({
    where: { ativa: true },
    orderBy: { nome: "asc" },
    select: { id: true, nome: true, motorista: true },
  });
}

export async function listProdutoresDaLinha(linhaId: string) {
  return db.produtor.findMany({
    where: { linhaId, ativo: true },
    orderBy: { nome: "asc" },
    select: { id: true, nome: true, observacoes: true },
  });
}

export type ColetaHoje = {
  produtorId: string;
  periodo: "MANHA" | "TARDE" | "NOITE";
  litros: number;
  id: string;
};

/** Coletas já registradas hoje para um conjunto de produtores. */
export async function listColetasHoje(
  produtorIds: string[]
): Promise<ColetaHoje[]> {
  if (produtorIds.length === 0) return [];
  const today = startOfDay(new Date());
  const rows = await db.coleta.findMany({
    where: { produtorId: { in: produtorIds }, data: { gte: today } },
    select: { id: true, produtorId: true, periodo: true, litros: true },
  });
  return rows.map((r) => ({
    id: r.id,
    produtorId: r.produtorId,
    periodo: r.periodo,
    litros: dec(r.litros),
  }));
}
