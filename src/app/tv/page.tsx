import { Package, Users, Weight, Boxes } from "lucide-react";
import type { ProductionEntry } from "@prisma/client";
import { getOverviewStats, getRecentActivity } from "@/app/dashboard/queries";
import { fmtInt, fmtKg, fmtRelative } from "@/lib/format";
import { findProduct } from "@/lib/constants/products";
import { TvClock } from "./_components/tv-clock";
import { TvRefresher } from "./_components/tv-refresher";

export const dynamic = "force-dynamic";

export default async function TvPage() {
  const [stats, recent] = await Promise.all([
    getOverviewStats(),
    getRecentActivity(8),
  ]);

  return (
    <main
      className="relative flex min-h-screen flex-col overflow-hidden bg-[#050507] text-white"
    >
      {/* Glow */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[600px] w-[1200px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl"
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.15]" aria-hidden />

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="relative z-10 flex items-start justify-between px-8 pt-8 sm:px-14 sm:pt-10">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-white/60 sm:text-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/70" />
              <span className="relative h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span><span className="font-semibold text-white/90">LactFlow</span> <span className="font-light text-emerald-400">Pulse</span> · embalagem ao vivo</span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-4xl">
            Operação em tempo real
          </h1>
        </div>
        <TvClock />
      </header>

      {/* ── KPIs gigantes ──────────────────────────────────────────────────── */}
      <section className="relative z-10 grid flex-1 grid-cols-2 gap-4 px-8 py-8 sm:gap-6 sm:px-14 sm:py-10 lg:grid-cols-4">
        <TvStat
          label="Lançamentos hoje"
          value={fmtInt(stats.today.entries)}
          icon={<Boxes className="h-6 w-6" />}
          accent="emerald"
        />
        <TvStat
          label="Peças hoje"
          value={fmtInt(stats.today.pieces)}
          icon={<Package className="h-6 w-6" />}
          accent="amber"
        />
        <TvStat
          label="Peso hoje"
          value={fmtKg(stats.today.kg)}
          icon={<Weight className="h-6 w-6" />}
          accent="sky"
        />
        <TvStat
          label="Operadores"
          value={fmtInt(stats.today.operators)}
          icon={<Users className="h-6 w-6" />}
          accent="violet"
        />
      </section>

      {/* ── Atividade recente ─────────────────────────────────────────────── */}
      <section className="relative z-10 border-t border-white/10 px-8 py-6 sm:px-14 sm:py-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-white/70 sm:text-base">
            Últimos lançamentos
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            ao vivo
          </span>
        </div>

        {recent.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-12 text-center text-white/60">
            Sem lançamentos ainda. A tela atualiza automaticamente.
          </div>
        ) : (
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {recent.map((e) => {
              const product = findProduct(e.productSlug);
              return (
                <li
                  key={e.id}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-sm"
                >
                  <span
                    className={`h-10 w-1.5 shrink-0 rounded-full bg-gradient-to-b ${product?.accent ?? "from-white/40 to-white/20"}`}
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-base font-semibold sm:text-lg">
                      {e.productName}
                    </div>
                    <div className="mt-0.5 text-xs tabular text-white/60 sm:text-sm">
                      {summarize(e)} · {e.operator}
                    </div>
                  </div>
                  <span className="shrink-0 text-xs tabular text-white/50 sm:text-sm">
                    {fmtRelative(e.createdAt)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <footer className="relative z-10 border-t border-white/10 px-8 py-3 text-center text-[11px] text-white/40 sm:px-14">
        <span className="font-semibold text-white/80">LactFlow</span> <span className="font-light text-emerald-400">Pulse</span> · TV Mode · atualização realtime · {new Date().getFullYear()}
      </footer>

      <TvRefresher />
    </main>
  );
}

function TvStat({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  accent: "emerald" | "amber" | "sky" | "violet";
}) {
  const ACCENT = {
    emerald: "from-emerald-500/15 text-emerald-400 ring-emerald-500/20",
    amber: "from-amber-500/15 text-amber-400 ring-amber-500/20",
    sky: "from-sky-500/15 text-sky-400 ring-sky-500/20",
    violet: "from-violet-500/15 text-violet-400 ring-violet-500/20",
  }[accent];

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-6 sm:p-8">
      <div
        className={`absolute inset-x-0 top-0 h-32 bg-gradient-to-b ${ACCENT.split(" ")[0]} to-transparent opacity-50`}
        aria-hidden
      />
      <div className="relative">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-white/60 sm:text-sm">
          <span className={`flex h-7 w-7 items-center justify-center rounded-md ring-1 ${ACCENT.split(" ").slice(1).join(" ")} bg-white/5`}>
            {icon}
          </span>
          {label}
        </div>
        <div className="mt-4 truncate text-4xl font-bold tabular tracking-tight sm:text-6xl lg:text-7xl">
          {value}
        </div>
      </div>
    </div>
  );
}

function summarize(e: ProductionEntry): string {
  if (e.type === "PIECE") return `${fmtInt(e.quantity)} peças`;
  if (e.type === "WEIGHT") return fmtKg(e.weightKg ? Number(e.weightKg) : 0);
  return `${fmtInt(e.quantity)}× ${e.packageSize}g · ${fmtKg(e.weightKg ? Number(e.weightKg) : 0)}`;
}
