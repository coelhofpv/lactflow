import { Package, Weight, Boxes } from "lucide-react";
import { fmtInt, fmtKg } from "@/lib/format";

type Props = {
  count: number;
  totalPieces: number;
  totalWeightKg: number;
};

export function TodaySummary({ count, totalPieces, totalWeightKg }: Props) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      <Stat icon={<Boxes className="h-4 w-4" />} label="Lançamentos" value={fmtInt(count)} />
      <Stat icon={<Package className="h-4 w-4" />} label="Peças" value={fmtInt(totalPieces)} />
      <Stat icon={<Weight className="h-4 w-4" />} label="Peso total" value={fmtKg(totalWeightKg)} />
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-card p-3">
      <div className="mb-1 flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <div className="text-xl font-semibold leading-none sm:text-2xl">{value}</div>
    </div>
  );
}
