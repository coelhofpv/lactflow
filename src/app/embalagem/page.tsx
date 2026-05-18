import Link from "next/link";
import { ArrowLeft, LayoutDashboard } from "lucide-react";
import { listRecentEntries, getTodayTotals } from "./actions";
import { requireOperator } from "@/lib/auth/operator";
import { SyncStatus } from "@/components/sync-status";
import { SessionBar } from "./_components/session-bar";
import { TodaySummary } from "./_components/today-summary";
import { ProductGrid } from "./_components/product-grid";
import { RecentEntries } from "./_components/recent-entries";
import { PendingEntries } from "./_components/pending-entries";

export const dynamic = "force-dynamic";

export default async function EmbalagemPage() {
  const t0 = Date.now();
  console.log("[embalagem] render start");
  const session = await requireOperator();
  console.log("[embalagem] session ok", { operator: session.name, ms: Date.now() - t0 });
  const [entries, totals] = await Promise.all([listRecentEntries(12), getTodayTotals()]);
  console.log("[embalagem] data ok", { entries: entries.length, ms: Date.now() - t0 });

  return (
    <main className="min-h-screen bg-muted/30 pb-16">
      {/* ── Header sticky ─────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Início</span>
          </Link>
          <div className="flex flex-col text-center leading-none">
            <span className="inline-flex items-center justify-center gap-1 text-[10px] uppercase tracking-widest text-muted-foreground">
              <span className="font-semibold text-foreground">LactFlow</span>
              <span className="font-light text-emerald-500">Pulse</span>
            </span>
            <span className="mt-0.5 text-sm font-bold sm:text-base">Embalagem</span>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <LayoutDashboard className="h-4 w-4" />
            <span className="hidden sm:inline">Painel</span>
          </Link>
        </div>
      </header>

      {/* ── Conteúdo ──────────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-5xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-8">
        <div className="flex items-center justify-between gap-3">
          <SessionBar operator={{ name: session.name, role: session.role }} />
        </div>
        <div className="flex items-center justify-between rounded-xl border border-border bg-card/60 px-4 py-2.5">
          <span className="text-xs uppercase tracking-widest text-muted-foreground">
            Status
          </span>
          <SyncStatus />
        </div>
        <TodaySummary {...totals} />

        <section aria-labelledby="produtos-heading">
          <div className="mb-3 flex items-end justify-between">
            <h2 id="produtos-heading" className="text-base font-bold uppercase tracking-wide sm:text-lg">
              Produtos
            </h2>
            <span className="text-xs text-muted-foreground">Toque para registrar</span>
          </div>
          <ProductGrid operatorName={session.name} />
        </section>

        <PendingEntries />

        <section aria-labelledby="recentes-heading" className="pt-2">
          <div className="mb-3 flex items-end justify-between">
            <h2 id="recentes-heading" className="text-base font-bold uppercase tracking-wide sm:text-lg">
              Últimos lançamentos
            </h2>
            <span className="text-xs text-muted-foreground">
              {entries.length} {entries.length === 1 ? "registro" : "registros"}
            </span>
          </div>
          <RecentEntries entries={entries} />
        </section>
      </div>
    </main>
  );
}
