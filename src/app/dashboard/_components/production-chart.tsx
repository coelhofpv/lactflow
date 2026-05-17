"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { MotionCard } from "./motion-card";
import { fmtKg } from "@/lib/format";
import type { TimelinePoint } from "../queries";

export function ProductionChart({ data }: { data: TimelinePoint[] }) {
  return (
    <MotionCard delay={0.15} className="p-5">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h3 className="text-sm font-semibold">Produção das últimas 24h</h3>
          <p className="text-xs text-muted-foreground">Peso embalado por hora (kg)</p>
        </div>
        <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-500">
          ao vivo
        </span>
      </div>

      <div className="-mx-2 h-56 w-[calc(100%+1rem)] sm:h-64">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="gradKg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.45} />
                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 6" vertical={false} />
            <XAxis
              dataKey="hour"
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
              minTickGap={24}
            />
            <YAxis
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={32}
              tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v))}
            />
            <Tooltip
              cursor={{ stroke: "hsl(var(--border))", strokeWidth: 1, strokeDasharray: "2 4" }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const point = payload[0]!.payload as TimelinePoint;
                return (
                  <div className="rounded-lg border border-border bg-popover/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
                    <div className="mb-1 font-semibold">{label}</div>
                    <div className="tabular text-foreground">{fmtKg(point.kg)}</div>
                    <div className="tabular text-muted-foreground">{point.pieces} peças • {point.count} lançamentos</div>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="kg"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              fill="url(#gradKg)"
              activeDot={{ r: 4, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </MotionCard>
  );
}
