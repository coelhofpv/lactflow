import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Droplets, Milk, Route, Users } from "lucide-react";
import { requireOperator } from "@/lib/auth/operator";
import { canViewColetaDashboard } from "@/lib/auth/permissions";
import {
  getColetaOverview,
  getDailyTimeline,
  getLinhasRankingHoje,
  getProdutoresRanking,
  getMotoristasRankingMes,
} from "@/lib/coleta/queries";
import { StatCard } from "@/app/dashboard/_components/stat-card";
import { MotionCard } from "@/app/dashboard/_components/motion-card";
import {
  ChartSkeleton,
  ListSkeleton,
  StatsRowSkeleton,
} from "@/app/dashboard/_components/skeletons";
import { ColetaTimelineChart } from "./_components/coleta-timeline";
import { ColetaRealtimeRefresher } from "./_components/coleta-realtime";
import { fmtInt } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ColetaDashboardPage() {
  const session = await requireOperator();
  if (!canViewColetaDashboard(session.role)) redirect("/dashboard");

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 p-4 sm:space-y-6 sm:p-6 lg:p-8">
      <PageHeader />

      <Suspense fallback={<StatsRowSkeleton />}>
        <StatsRow />
      </Suspense>

      <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
        <div className="lg:col-span-2">
          <Suspense fallback={<ChartSkeleton />}>
            <Timeline />
          </Suspense>
        </div>
        <div>
          <Suspense fallback={<ListSkeleton />}>
            <LinhasHoje />
          </Suspense>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        <Suspense fallback={<ListSkeleton />}>
          <TopProdutoresSemana />
        </Suspense>
        <Suspense fallback={<ListSkeleton />}>
          <MotoristasMes />
        </Suspense>
      </div>

      <ColetaRealtimeRefresher />
    </div>
  );
}

// ─── Header ─────────────────────────────────────────────────────────────────

function PageHeader() {
  return (
    <header>
      <div className="mb-1 flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
        <Milk className="h-3 w-3" />
        <span>Coleta de leite</span>
      </div>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Visão geral da coleta
      </h1>
      <p className="text-sm text-muted-foreground">
        Litros recebidos por linha, produtor e motorista — em tempo real.
      </p>
    </header>
  );
}

// ─── Stats ──────────────────────────────────────────────────────────────────

async function StatsRow() {
  const o = await getColetaOverview();
  const deltaHoje = pct(o.today.litros, o.yesterdayLitros);

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
      <StatCard
        label="Litros hoje"
        value={`${fmtL(o.today.litros)} L`}
        hint={`${fmtL(o.yesterdayLitros)} L ontem`}
        delta={deltaHoje}
        icon={<Droplets className="h-4 w-4" />}
        accent="primary"
        delay={0}
      />
      <StatCard
        label="Coletas hoje"
        value={fmtInt(o.today.coletas)}
        icon={<Milk className="h-4 w-4" />}
        accent="sky"
        delay={0.05}
        hint={`${fmtL(o.weekLitros)} L na semana`}
      />
      <StatCard
        label="Linhas ativas"
        value={fmtInt(o.linhasAtivas)}
        icon={<Route className="h-4 w-4" />}
        accent="violet"
        delay={0.1}
        hint={`${fmtL(o.monthLitros)} L este mês`}
      />
      <StatCard
        label="Produtores ativos"
        value={fmtInt(o.produtoresAtivos)}
        icon={<Users className="h-4 w-4" />}
        accent="amber"
        delay={0.15}
      />
    </div>
  );
}

async function Timeline() {
  const data = await getDailyTimeline(14);
  return <ColetaTimelineChart data={data} />;
}

async function LinhasHoje() {
  const items = await getLinhasRankingHoje();
  const max = Math.max(...items.map((i) => i.litros), 1);
  return (
    <MotionCard delay={0.15} className="p-5">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h3 className="text-sm font-semibold">Linhas hoje</h3>
          <p className="text-xs text-muted-foreground">Ranking por litros</p>
        </div>
        <span className="text-[11px] text-muted-foreground">{items.length}</span>
      </div>
      {items.length === 0 ? (
        <EmptyHint label="Nenhuma coleta registrada hoje." />
      ) : (
        <ul className="space-y-3">
          {items.map((l, idx) => {
            const pctW = (l.litros / max) * 100;
            return (
              <li key={l.id}>
                <div className="mb-1.5 flex items-baseline justify-between text-sm">
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-xs tabular text-muted-foreground">{String(idx + 1).padStart(2, "0")}</span>
                    <span className="truncate font-medium">{l.nome}</span>
                  </div>
                  <div className="text-xs tabular text-muted-foreground">
                    <span className="font-semibold text-foreground">{fmtL(l.litros)} L</span>
                    <span className="ml-2">• {l.coletas}</span>
                  </div>
                </div>
                <div className="relative h-1.5 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-700 transition-all duration-700"
                    style={{ width: `${pctW}%` }}
                  />
                </div>
                {l.motorista && (
                  <div className="mt-0.5 text-[10px] text-muted-foreground">motorista: {l.motorista}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </MotionCard>
  );
}

async function TopProdutoresSemana() {
  const items = await getProdutoresRanking(7, 10);
  const max = Math.max(...items.map((i) => i.litros), 1);
  return (
    <MotionCard delay={0.2} className="p-5">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h3 className="text-sm font-semibold">Top 10 produtores (7 dias)</h3>
          <p className="text-xs text-muted-foreground">Por litros entregues</p>
        </div>
      </div>
      {items.length === 0 ? (
        <EmptyHint label="Nenhum produtor na semana." />
      ) : (
        <ul className="space-y-3">
          {items.map((p, idx) => {
            const pctW = (p.litros / max) * 100;
            return (
              <li key={p.id}>
                <div className="mb-1.5 flex items-baseline justify-between text-sm">
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-xs tabular text-muted-foreground">{String(idx + 1).padStart(2, "0")}</span>
                    <span className="truncate font-medium">{p.nome}</span>
                    <span className="rounded bg-secondary px-1 py-0.5 text-[9px] uppercase tracking-wide text-muted-foreground">
                      {p.linha}
                    </span>
                  </div>
                  <div className="text-xs tabular text-muted-foreground">
                    <span className="font-semibold text-foreground">{fmtL(p.litros)} L</span>
                  </div>
                </div>
                <div className="relative h-1.5 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-sky-500 to-sky-700 transition-all duration-700"
                    style={{ width: `${pctW}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </MotionCard>
  );
}

async function MotoristasMes() {
  const items = await getMotoristasRankingMes();
  const max = Math.max(...items.map((i) => i.litros), 1);
  return (
    <MotionCard delay={0.25} className="p-5">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h3 className="text-sm font-semibold">Motoristas (mês)</h3>
          <p className="text-xs text-muted-foreground">Total agregado por motorista</p>
        </div>
      </div>
      {items.length === 0 ? (
        <EmptyHint label="Sem coletas no mês." />
      ) : (
        <ul className="space-y-3">
          {items.map((m, idx) => {
            const pctW = (m.litros / max) * 100;
            return (
              <li key={m.motorista}>
                <div className="mb-1.5 flex items-baseline justify-between text-sm">
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-xs tabular text-muted-foreground">{String(idx + 1).padStart(2, "0")}</span>
                    <span className="truncate font-medium">{m.motorista}</span>
                  </div>
                  <div className="text-xs tabular text-muted-foreground">
                    <span className="font-semibold text-foreground">{fmtL(m.litros)} L</span>
                    <span className="ml-2">• {m.coletas}</span>
                  </div>
                </div>
                <div className="relative h-1.5 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-violet-500 to-violet-700 transition-all duration-700"
                    style={{ width: `${pctW}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </MotionCard>
  );
}

function EmptyHint({ label }: { label: string }) {
  return (
    <div className="flex h-24 flex-col items-center justify-center text-center">
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

function fmtL(n: number): string {
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }).format(Math.round(n));
}

function pct(cur: number, prev: number): number | undefined {
  if (prev === 0) return cur === 0 ? 0 : undefined;
  return ((cur - prev) / prev) * 100;
}
