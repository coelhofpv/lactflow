import { MotionCard } from "./motion-card";
import { fmtInt, fmtKg } from "@/lib/format";
import { findProduct } from "@/lib/constants/products";
import type { TopProduct } from "../queries";

export function TopProducts({ items }: { items: TopProduct[] }) {
  const max = Math.max(...items.map((i) => i.count), 1);

  return (
    <MotionCard delay={0.2} className="p-5">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h3 className="text-sm font-semibold">Top produtos hoje</h3>
          <p className="text-xs text-muted-foreground">Por nº de lançamentos</p>
        </div>
        <span className="text-[11px] text-muted-foreground">{items.length} ativos</span>
      </div>

      {items.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="space-y-3">
          {items.map((p, idx) => {
            const product = findProduct(p.slug);
            const pct = (p.count / max) * 100;
            return (
              <li key={p.slug} className="group">
                <div className="mb-1.5 flex items-baseline justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-xs tabular text-muted-foreground">{String(idx + 1).padStart(2, "0")}</span>
                    <span className="font-medium">{p.name}</span>
                  </div>
                  <div className="tabular text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">{fmtInt(p.count)}</span> {p.kg > 0 && <>• {fmtKg(p.kg)}</>}
                  </div>
                </div>
                <div className="relative h-1.5 overflow-hidden rounded-full bg-secondary">
                  <div
                    className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r ${product?.accent ?? "from-emerald-500 to-emerald-600"} transition-all duration-700`}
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

function EmptyState() {
  return (
    <div className="flex h-32 flex-col items-center justify-center text-center">
      <p className="text-sm font-medium">Nenhum lançamento ainda hoje</p>
      <p className="text-xs text-muted-foreground">Os top produtos aparecem aqui assim que houver dados.</p>
    </div>
  );
}
