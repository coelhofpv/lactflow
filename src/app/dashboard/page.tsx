import { Suspense } from "react";
import { Boxes, Package, Users, Weight } from "lucide-react";
import {
  getDistribution,
  getHourlyTimeline,
  getOverviewStats,
  getRecentActivity,
  getTopProducts,
} from "./queries";
import { getOperatorRanking } from "@/lib/reports/queries";
import { StatCard } from "./_components/stat-card";
import { ProductionChart } from "./_components/production-chart";
import { TopProducts } from "./_components/top-products";
import { Distribution } from "./_components/distribution";
import { RecentActivity } from "./_components/recent-activity";
import { OperatorRanking } from "./_components/operator-ranking";
import { ChartSkeleton, ListSkeleton, StatsRowSkeleton } from "./_components/skeletons";
import { fmtInt, fmtKg } from "@/lib/format";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function DashboardPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 p-4 sm:space-y-6 sm:p-6 lg:p-8">
      <PageHeader />

      <Suspense fallback={<StatsRowSkeleton />}>
        <StatsRow />
      </Suspense>

      <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
        <div className="lg:col-span-2">
          <Suspense fallback={<ChartSkeleton />}>
            <ProductionBlock />
          </Suspense>
        </div>
        <div>
          <Suspense fallback={<ListSkeleton />}>
            <DistributionBlock />
          </Suspense>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        <Suspense fallback={<ListSkeleton />}>
          <TopProductsBlock />
        </Suspense>
        <Suspense fallback={<ListSkeleton />}>
          <OperatorRankingBlock />
        </Suspense>
      </div>

      <Suspense fallback={<ListSkeleton />}>
        <RecentActivityBlock />
      </Suspense>
    </div>
  );
}

// ─── Header ──────────────────────────────────────────────────────────────────

function PageHeader() {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
        <span>Visão geral</span>
      </div>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Operação de embalagem
      </h1>
      <p className="text-sm capitalize text-muted-foreground">
        {formatter.format(now)}
      </p>
    </div>
  );
}

// ─── Async server blocks ─────────────────────────────────────────────────────

async function StatsRow() {
  const s = await getOverviewStats();

  const piecesDelta = pctDelta(s.today.pieces, s.yesterday.pieces);
  const kgDelta = pctDelta(s.today.kg, s.yesterday.kg);
  const entriesDelta = pctDelta(s.today.entries, s.yesterday.entries);

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
      <StatCard
        label="Lançamentos hoje"
        value={fmtInt(s.today.entries)}
        hint={`${s.yesterday.entries} ontem`}
        delta={entriesDelta}
        icon={<Boxes className="h-4 w-4" />}
        accent="primary"
        delay={0}
      />
      <StatCard
        label="Peças hoje"
        value={fmtInt(s.today.pieces)}
        hint={`${fmtInt(s.yesterday.pieces)} ontem`}
        delta={piecesDelta}
        icon={<Package className="h-4 w-4" />}
        accent="amber"
        delay={0.05}
      />
      <StatCard
        label="Peso hoje"
        value={fmtKg(s.today.kg)}
        hint={`${fmtKg(s.yesterday.kg)} ontem`}
        delta={kgDelta}
        icon={<Weight className="h-4 w-4" />}
        accent="sky"
        delay={0.1}
      />
      <StatCard
        label="Operadores hoje"
        value={fmtInt(s.today.operators)}
        hint={`${fmtKg(s.week.kg)} esta semana`}
        icon={<Users className="h-4 w-4" />}
        accent="violet"
        delay={0.15}
      />
    </div>
  );
}

async function ProductionBlock() {
  const data = await getHourlyTimeline(24);
  return <ProductionChart data={data} />;
}

async function TopProductsBlock() {
  const items = await getTopProducts(5, 1);
  return <TopProducts items={items} />;
}

async function DistributionBlock() {
  const slices = await getDistribution(7);
  return <Distribution slices={slices} />;
}

async function RecentActivityBlock() {
  const entries = await getRecentActivity(8);
  return <RecentActivity entries={entries} />;
}

async function OperatorRankingBlock() {
  const items = await getOperatorRanking(1, 8);
  return <OperatorRanking items={items} />;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function pctDelta(current: number, previous: number): number | undefined {
  if (previous === 0) return current === 0 ? 0 : undefined;
  return ((current - previous) / previous) * 100;
}
