import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { listRecentEntries, getTodayTotals } from "./actions";
import { OperatorProvider } from "./_components/operator-provider";
import { OperatorBar } from "./_components/operator-bar";
import { TodaySummary } from "./_components/today-summary";
import { ProductGrid } from "./_components/product-grid";
import { RecentEntries } from "./_components/recent-entries";

export const dynamic = "force-dynamic";

export default async function EmbalagemPage() {
  const [entries, totals] = await Promise.all([listRecentEntries(12), getTodayTotals()]);

  return (
    <OperatorProvider>
      <main className="min-h-screen bg-muted/30 pb-16">
        {/* ── Header sticky ───────────────────────────────────────────────── */}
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
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
                LactFlow
              </span>
              <span className="text-sm font-bold sm:text-base">Embalagem</span>
            </div>
            <span className="w-8" aria-hidden />
          </div>
        </header>

        {/* ── Conteúdo ────────────────────────────────────────────────────── */}
        <div className="mx-auto max-w-5xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-8">
          <OperatorBar />
          <TodaySummary {...totals} />

          <section aria-labelledby="produtos-heading">
            <div className="mb-3 flex items-end justify-between">
              <h2 id="produtos-heading" className="text-base font-bold uppercase tracking-wide sm:text-lg">
                Produtos
              </h2>
              <span className="text-xs text-muted-foreground">Toque para registrar</span>
            </div>
            <ProductGrid />
          </section>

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
    </OperatorProvider>
  );
}
