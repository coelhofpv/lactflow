import { Users } from "lucide-react";
import { MotionCard } from "./motion-card";
import { fmtInt, fmtKg } from "@/lib/format";
import type { ReportByOperator } from "@/lib/reports/types";

const ACCENTS = [
  "from-emerald-500 to-emerald-700",
  "from-sky-500 to-sky-700",
  "from-violet-500 to-violet-700",
  "from-amber-500 to-amber-700",
  "from-rose-500 to-rose-700",
  "from-fuchsia-500 to-fuchsia-700",
  "from-cyan-500 to-cyan-700",
  "from-orange-500 to-orange-700",
];

export function OperatorRanking({ items }: { items: ReportByOperator[] }) {
  const max = Math.max(...items.map((i) => i.count), 1);

  return (
    <MotionCard delay={0.2} className="p-5">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h3 className="text-sm font-semibold">Operadores hoje</h3>
          <p className="text-xs text-muted-foreground">Ranking por lançamentos</p>
        </div>
        <span className="text-[11px] text-muted-foreground">{items.length} ativos</span>
      </div>

      {items.length === 0 ? (
        <div className="flex h-32 flex-col items-center justify-center text-center">
          <Users className="mb-2 h-5 w-5 text-muted-foreground" />
          <p className="text-sm font-medium">Nenhum operador hoje</p>
          <p className="text-xs text-muted-foreground">O ranking aparece assim que houver lançamentos.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((o, idx) => {
            const pct = (o.count / max) * 100;
            const accent = ACCENTS[idx % ACCENTS.length];
            return (
              <li key={o.name}>
                <div className="mb-1.5 flex items-baseline justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="tabular text-xs text-muted-foreground">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="truncate font-medium">{o.name}</span>
                  </div>
                  <div className="tabular text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">{fmtInt(o.count)}</span>
                    {o.kg > 0 && <span className="ml-2">{fmtKg(o.kg)}</span>}
                  </div>
                </div>
                <div className="relative h-1.5 overflow-hidden rounded-full bg-secondary">
                  <div
                    className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r ${accent} transition-all duration-700`}
                    style={{ width: `${pct}%` }}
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
