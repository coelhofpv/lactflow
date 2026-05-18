"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "hoje", label: "Hoje" },
  { value: "semana", label: "7d" },
  { value: "mes", label: "Mês" },
] as const;

export type LinhasPeriod = (typeof OPTIONS)[number]["value"];

export function LinhasRankingToggle({ active }: { active: LinhasPeriod }) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();

  const set = (v: LinhasPeriod) => {
    const params = new URLSearchParams(search.toString());
    if (v === "hoje") params.delete("lp");
    else params.set("lp", v);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="flex items-center gap-0.5 rounded-md border border-border bg-background p-0.5">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => set(o.value)}
          className={cn(
            "rounded px-2 py-1 text-[11px] font-medium uppercase tracking-wide transition-colors",
            active === o.value
              ? "bg-secondary text-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
