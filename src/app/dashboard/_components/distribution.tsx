import { MotionCard } from "./motion-card";
import type { DistributionSlice } from "../queries";

const COLORS: Record<DistributionSlice["type"], string> = {
  PIECE: "from-amber-500 to-orange-500",
  WEIGHT: "from-sky-500 to-cyan-500",
  WEIGHT_PACKAGED: "from-violet-500 to-fuchsia-500",
};

export function Distribution({ slices }: { slices: DistributionSlice[] }) {
  const total = slices.reduce((sum, s) => sum + s.count, 0);

  return (
    <MotionCard delay={0.25} className="p-5">
      <div className="mb-4">
        <h3 className="text-sm font-semibold">Distribuição (7 dias)</h3>
        <p className="text-xs text-muted-foreground">% de lançamentos por tipo de medida</p>
      </div>

      {total === 0 ? (
        <div className="flex h-32 flex-col items-center justify-center text-center text-sm text-muted-foreground">
          Nenhum dado na última semana.
        </div>
      ) : (
        <>
          <div className="mb-4 flex h-3 w-full overflow-hidden rounded-full bg-secondary">
            {slices.map((s) => {
              const pct = total ? (s.count / total) * 100 : 0;
              if (pct === 0) return null;
              return (
                <div
                  key={s.type}
                  className={`bg-gradient-to-r ${COLORS[s.type]} transition-all`}
                  style={{ width: `${pct}%` }}
                  aria-label={`${s.label} ${pct.toFixed(0)}%`}
                />
              );
            })}
          </div>

          <ul className="space-y-2">
            {slices.map((s) => {
              const pct = total ? (s.count / total) * 100 : 0;
              return (
                <li key={s.type} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full bg-gradient-to-r ${COLORS[s.type]}`} />
                    <span className="text-foreground">{s.label}</span>
                  </div>
                  <div className="tabular text-muted-foreground">
                    <span className="font-semibold text-foreground">{pct.toFixed(0)}%</span>
                    <span className="ml-2 text-xs">({s.count})</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </MotionCard>
  );
}
