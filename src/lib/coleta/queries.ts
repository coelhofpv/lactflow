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

// ─── Ranking por linha em período arbitrário ─────────────────────────────────

export async function getLinhasRankingPeriodo(period: "hoje" | "semana" | "mes"): Promise<LinhaRanking[]> {
  const start =
    period === "hoje"
      ? startOfDay(new Date())
      : period === "semana"
      ? startOfDay(subDays(new Date(), 6))
      : startOfMonth(new Date());

  const grouped = await db.coleta.groupBy({
    by: ["linhaId"],
    where: { data: { gte: start } },
    _sum: { litros: true },
    _count: true,
  });
  const linhas = await db.linha.findMany({
    where: { id: { in: grouped.map((g) => g.linhaId) } },
    select: { id: true, nome: true, motorista: true },
  });
  return grouped
    .map((g) => {
      const l = linhas.find((x) => x.id === g.linhaId);
      return {
        id: g.linhaId,
        nome: l?.nome ?? "(removida)",
        motorista: l?.motorista ?? null,
        litros: dec(g._sum.litros),
        coletas: g._count,
      } satisfies LinhaRanking;
    })
    .sort((a, b) => b.litros - a.litros);
}

// ─── Visão consolidada por linha (cards) ─────────────────────────────────────

export type LinhaConsolidado = {
  id: string;
  nome: string;
  motorista: string | null;
  ativa: boolean;
  produtoresAtivos: number;
  produtoresQueEntregaramHoje: number;
  cobertura: number;        // % produtores ativos que entregaram hoje
  litrosHoje: number;
  litrosSemana: number;
  litrosMes: number;
  spark: number[];          // litros últimos 7 dias (incluindo hoje)
};

export async function getLinhasConsolidado(): Promise<LinhaConsolidado[]> {
  const today = startOfDay(new Date());
  const weekStart = startOfDay(subDays(new Date(), 6));
  const monthStart = startOfMonth(new Date());

  const [linhas, hoje, semana, mes, coletasHoje, semanaEntries] = await Promise.all([
    db.linha.findMany({
      orderBy: [{ ativa: "desc" }, { nome: "asc" }],
      include: { _count: { select: { produtores: { where: { ativo: true } } } } },
    }),
    db.coleta.groupBy({ by: ["linhaId"], where: { data: { gte: today } }, _sum: { litros: true } }),
    db.coleta.groupBy({ by: ["linhaId"], where: { data: { gte: weekStart } }, _sum: { litros: true } }),
    db.coleta.groupBy({ by: ["linhaId"], where: { data: { gte: monthStart } }, _sum: { litros: true } }),
    // Quem entregou hoje (distinct produtor por linha)
    db.coleta.findMany({
      where: { data: { gte: today } },
      select: { linhaId: true, produtorId: true },
      distinct: ["linhaId", "produtorId"],
    }),
    // Para sparkline 7d por linha
    db.coleta.findMany({
      where: { data: { gte: weekStart } },
      select: { linhaId: true, data: true, litros: true },
    }),
  ]);

  const litrosBy = (rows: typeof hoje) => new Map(rows.map((r) => [r.linhaId, dec(r._sum.litros)]));
  const mHoje = litrosBy(hoje);
  const mSemana = litrosBy(semana);
  const mMes = litrosBy(mes);

  const entregaramHojePorLinha = new Map<string, Set<string>>();
  for (const c of coletasHoje) {
    if (!entregaramHojePorLinha.has(c.linhaId)) entregaramHojePorLinha.set(c.linhaId, new Set());
    entregaramHojePorLinha.get(c.linhaId)!.add(c.produtorId);
  }

  // Sparkline: 7 buckets (idx 0 = 6 dias atrás, idx 6 = hoje)
  const sparkBy = new Map<string, number[]>();
  const dayMs = 86_400_000;
  const todayKey = today.getTime();
  for (const e of semanaEntries) {
    const dayKey = startOfDay(new Date(e.data)).getTime();
    const idx = 6 - Math.floor((todayKey - dayKey) / dayMs);
    if (idx < 0 || idx > 6) continue;
    if (!sparkBy.has(e.linhaId)) sparkBy.set(e.linhaId, new Array(7).fill(0));
    sparkBy.get(e.linhaId)![idx] += dec(e.litros);
  }

  return linhas.map((l) => {
    const ativos = l._count.produtores;
    const entregaram = entregaramHojePorLinha.get(l.id)?.size ?? 0;
    const cobertura = ativos > 0 ? Math.round((entregaram / ativos) * 100) : 0;
    return {
      id: l.id,
      nome: l.nome,
      motorista: l.motorista,
      ativa: l.ativa,
      produtoresAtivos: ativos,
      produtoresQueEntregaramHoje: entregaram,
      cobertura,
      litrosHoje: mHoje.get(l.id) ?? 0,
      litrosSemana: mSemana.get(l.id) ?? 0,
      litrosMes: mMes.get(l.id) ?? 0,
      spark: sparkBy.get(l.id) ?? new Array(7).fill(0),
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
