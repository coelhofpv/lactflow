import type { ProductionEntry } from "@prisma/client";
import { MotionCard } from "./motion-card";
import { fmtInt, fmtKg, fmtRelative } from "@/lib/format";
import { findProduct } from "@/lib/constants/products";

export function RecentActivity({ entries }: { entries: ProductionEntry[] }) {
  return (
    <MotionCard delay={0.3} className="overflow-hidden">
      <div className="flex items-end justify-between border-b border-border p-5">
        <div>
          <h3 className="text-sm font-semibold">Atividade recente</h3>
          <p className="text-xs text-muted-foreground">Últimos lançamentos do chão de fábrica</p>
        </div>
        <span className="text-[11px] text-muted-foreground">{entries.length} eventos</span>
      </div>

      {entries.length === 0 ? (
        <div className="px-5 py-10 text-center text-sm text-muted-foreground">
          Nenhuma atividade ainda. Os lançamentos aparecem aqui em tempo real.
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {entries.map((e) => {
            const product = findProduct(e.productSlug);
            return (
              <li key={e.id} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-secondary/30">
                <span
                  className={`h-9 w-1 shrink-0 rounded-full bg-gradient-to-b ${product?.accent ?? "from-slate-400 to-slate-600"}`}
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 truncate">
                    <span className="truncate text-sm font-medium">{e.productName}</span>
                    <span className="text-xs text-muted-foreground">•</span>
                    <span className="truncate text-xs text-muted-foreground">{e.operator}</span>
                  </div>
                  <div className="mt-0.5 text-xs text-muted-foreground tabular">
                    {summarize(e)}
                  </div>
                </div>
                <span className="shrink-0 text-[11px] tabular text-muted-foreground">
                  {fmtRelative(e.createdAt)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </MotionCard>
  );
}

function summarize(e: ProductionEntry): string {
  if (e.type === "PIECE") return `${fmtInt(e.quantity)} peças`;
  if (e.type === "WEIGHT") return fmtKg(e.weightKg ? Number(e.weightKg) : 0);
  return `${fmtInt(e.quantity)}× ${e.packageSize}g · ${fmtKg(e.weightKg ? Number(e.weightKg) : 0)}`;
}
