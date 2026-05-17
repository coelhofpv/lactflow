"use client";

import { Droplets, Users, Truck } from "lucide-react";
import { MotionCard } from "@/app/dashboard/_components/motion-card";
import { cn } from "@/lib/utils";
import type { LinhaConsolidado } from "@/lib/coleta/queries";

function fmtL(n: number): string {
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }).format(Math.round(n));
}

export function LinhasConsolidado({ items }: { items: LinhaConsolidado[] }) {
  if (items.length === 0) {
    return (
      <MotionCard delay={0.1} className="p-5">
        <p className="text-sm text-muted-foreground">Nenhuma linha cadastrada.</p>
      </MotionCard>
    );
  }

  return (
    <section>
      <div className="mb-3 flex items-end justify-between">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Por linha
          </h2>
          <p className="text-xs text-muted-foreground">
            Hoje · semana · mês · cobertura de produtores
          </p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2">
        {items.map((l, idx) => (
          <LinhaCard key={l.id} linha={l} delay={0.05 + idx * 0.04} />
        ))}
      </div>
    </section>
  );
}

function LinhaCard({ linha, delay }: { linha: LinhaConsolidado; delay: number }) {
  const accent = !linha.ativa
    ? "from-muted-foreground/40 to-muted-foreground/20"
    : "from-emerald-500 to-emerald-700";

  return (
    <MotionCard delay={delay} className={cn("relative overflow-hidden p-5", !linha.ativa && "opacity-70")}>
      {/* faixa colorida lateral */}
      <span
        className={cn("absolute inset-y-0 left-0 w-1 bg-gradient-to-b", accent)}
        aria-hidden
      />

      {/* Header */}
      <header className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold leading-tight">{linha.nome}</h3>
          <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
            <Truck className="h-3 w-3 shrink-0" />
            <span className="truncate">{linha.motorista || "Sem motorista"}</span>
          </div>
        </div>
        <Sparkline data={linha.spark} active={linha.ativa} />
      </header>

      {/* Totais */}
      <div className="grid grid-cols-3 gap-2 border-t border-border pt-3">
        <Metric label="Hoje" value={`${fmtL(linha.litrosHoje)} L`} highlight />
        <Metric label="Semana" value={`${fmtL(linha.litrosSemana)} L`} />
        <Metric label="Mês" value={`${fmtL(linha.litrosMes)} L`} />
      </div>

      {/* Cobertura */}
      <div className="mt-4 space-y-2">
        <div className="flex items-baseline justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <Users className="h-3 w-3" />
            Cobertura hoje
          </span>
          <span className="tabular text-foreground">
            <strong>{linha.produtoresQueEntregaramHoje}</strong>
            <span className="text-muted-foreground"> / {linha.produtoresAtivos} produtores</span>
            <span className="ml-2 font-semibold text-foreground">{linha.cobertura}%</span>
          </span>
        </div>
        <div className="relative h-1.5 overflow-hidden rounded-full bg-secondary">
          <div
            className={cn(
              "absolute inset-y-0 left-0 rounded-full transition-all duration-700",
              linha.cobertura >= 75
                ? "bg-gradient-to-r from-emerald-500 to-emerald-600"
                : linha.cobertura >= 40
                ? "bg-gradient-to-r from-amber-500 to-amber-600"
                : "bg-gradient-to-r from-rose-500 to-rose-600"
            )}
            style={{ width: `${linha.cobertura}%` }}
          />
        </div>
      </div>
    </MotionCard>
  );
}

function Metric({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className={cn("tabular tracking-tight", highlight ? "text-xl font-bold" : "text-base font-semibold text-muted-foreground")}>
        {value}
      </div>
    </div>
  );
}

function Sparkline({ data, active }: { data: number[]; active: boolean }) {
  const W = 80;
  const H = 32;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const stepX = data.length > 1 ? W / (data.length - 1) : W;
  const points = data
    .map((v, i) => {
      const x = i * stepX;
      const y = H - ((v - min) / range) * (H - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  const stroke = active ? "#10b981" : "#71717a";

  return (
    <svg width={W} height={H} className="shrink-0 opacity-90" aria-label="sparkline 7 dias" role="img">
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

export function LinhasConsolidadoSkeleton() {
  return (
    <section>
      <div className="mb-3 h-5 w-32 rounded bg-secondary/60" />
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-border bg-card p-5">
            <div className="mb-3 h-4 w-2/3 rounded bg-secondary/60" />
            <div className="mb-3 h-3 w-1/3 rounded bg-secondary/40" />
            <div className="grid grid-cols-3 gap-2 border-t border-border pt-3">
              {[0, 1, 2].map((j) => (
                <div key={j}>
                  <div className="mb-1 h-2 w-10 rounded bg-secondary/40" />
                  <div className="h-5 w-16 rounded bg-secondary/60" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// Droplets importado pra evitar tree-shake (uso futuro caso pluguem em outro lugar)
const _droplets = Droplets;
void _droplets;
