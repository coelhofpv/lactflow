import { Inbox } from "lucide-react";
import { ProductionEntry } from "@prisma/client";
import { fmtInt, fmtKg, fmtRelative } from "@/lib/format";
import { findProduct } from "@/lib/constants/products";
import { DeleteEntryButton } from "./delete-entry-button";

export function RecentEntries({ entries }: { entries: ProductionEntry[] }) {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card/50 py-12 text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Inbox className="h-7 w-7" />
        </div>
        <p className="font-semibold">Nenhum lançamento ainda</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Toque em um produto acima para registrar a primeira embalagem.
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-border overflow-hidden rounded-2xl border bg-card">
      {entries.map((e) => {
        const product = findProduct(e.productSlug);
        return (
          <li key={e.id} className="flex items-center gap-3 p-3 sm:p-4">
            <span
              className={`h-12 w-1.5 shrink-0 rounded-full bg-gradient-to-b ${
                product?.accent ?? "from-slate-400 to-slate-600"
              }`}
              aria-hidden
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate font-semibold">{e.productName}</span>
                <span className="text-xs text-muted-foreground">
                  • {fmtRelative(e.createdAt)}
                </span>
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-muted-foreground">
                <strong className="font-semibold tabular-nums text-foreground">
                  {summarize(e)}
                </strong>
                <span>•</span>
                <span className="truncate">{e.operator}</span>
              </div>
            </div>
            <DeleteEntryButton id={e.id} label={e.productName} />
          </li>
        );
      })}
    </ul>
  );
}

function summarize(e: ProductionEntry): string {
  if (e.type === "PIECE") return `${fmtInt(e.quantity)} peças`;
  if (e.type === "WEIGHT") return fmtKg(e.weightKg ? Number(e.weightKg) : 0);
  // WEIGHT_PACKAGED
  return `${fmtInt(e.quantity)}× ${e.packageSize}g (${fmtKg(e.weightKg ? Number(e.weightKg) : 0)})`;
}
