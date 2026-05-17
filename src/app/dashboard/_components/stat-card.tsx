"use client";

import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { MotionCard } from "./motion-card";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  value: string;
  hint?: string;
  delta?: number; // % vs comparativo
  icon: React.ReactNode; // JSX já renderizado (server → client safe)
  accent?: "primary" | "violet" | "amber" | "sky";
  delay?: number;
  spark?: number[];
};

const ACCENT: Record<NonNullable<Props["accent"]>, string> = {
  primary: "text-emerald-500 bg-emerald-500/10",
  violet: "text-violet-400 bg-violet-500/10",
  amber: "text-amber-400 bg-amber-500/10",
  sky: "text-sky-400 bg-sky-500/10",
};

export function StatCard({
  label,
  value,
  hint,
  delta,
  icon,
  accent = "primary",
  delay = 0,
  spark,
}: Props) {
  const hasDelta = typeof delta === "number" && Number.isFinite(delta);
  const positive = (delta ?? 0) > 0;
  const negative = (delta ?? 0) < 0;
  const flat = delta === 0;

  return (
    <MotionCard delay={delay} className="relative overflow-hidden bg-glow p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={cn("flex h-7 w-7 items-center justify-center rounded-md", ACCENT[accent])}>
            {icon}
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            {label}
          </span>
        </div>
        {hasDelta && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular",
              positive && "bg-emerald-500/10 text-emerald-500",
              negative && "bg-rose-500/10 text-rose-500",
              flat && "bg-muted text-muted-foreground"
            )}
          >
            {positive && <ArrowUpRight className="h-3 w-3" />}
            {negative && <ArrowDownRight className="h-3 w-3" />}
            {flat && <Minus className="h-3 w-3" />}
            {Math.abs(delta!).toFixed(0)}%
          </span>
        )}
      </div>

      <div className="mt-4 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-3xl font-bold tracking-tight tabular sm:text-4xl">
            {value}
          </div>
          {hint && (
            <div className="mt-1 truncate text-xs text-muted-foreground">{hint}</div>
          )}
        </div>
        {spark && spark.length > 1 && <Sparkline data={spark} accent={accent} />}
      </div>
    </MotionCard>
  );
}

function Sparkline({ data, accent }: { data: number[]; accent: NonNullable<Props["accent"]> }) {
  const W = 72;
  const H = 28;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const stepX = data.length > 1 ? W / (data.length - 1) : W;

  const points = data
    .map((v, i) => {
      const x = i * stepX;
      const y = H - ((v - min) / range) * H;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const stroke =
    accent === "primary" ? "#10b981" :
    accent === "violet"  ? "#a78bfa" :
    accent === "amber"   ? "#fbbf24" :
                           "#38bdf8";

  return (
    <svg width={W} height={H} className="shrink-0 opacity-90" aria-hidden>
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
