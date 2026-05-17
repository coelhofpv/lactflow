"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ROLES = [
  { value: "", label: "Todos" },
  { value: "ADMIN", label: "Admin" },
  { value: "SUPERVISOR", label: "Supervisor" },
  { value: "OPERATOR", label: "Operador" },
];

export function FilterBar() {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();

  const [q, setQ] = useState(search.get("q") ?? "");

  // debounce search
  useEffect(() => {
    const id = setTimeout(() => {
      const params = new URLSearchParams(search.toString());
      if (q.trim()) params.set("q", q.trim());
      else params.delete("q");
      router.replace(`${pathname}?${params.toString()}`);
    }, 250);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const setParam = (key: string, value: string) => {
    const params = new URLSearchParams(search.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    router.replace(`${pathname}?${params.toString()}`);
  };

  const role = search.get("role") ?? "";
  const inactive = search.get("inactive") === "1";

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card/60 p-3">
      <div className="relative flex-1 min-w-[200px]">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar por nome..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="h-9 pl-8 pr-8"
        />
        {q && (
          <button
            type="button"
            onClick={() => setQ("")}
            aria-label="Limpar busca"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-1 rounded-md border border-border bg-background p-0.5">
        {ROLES.map((r) => (
          <button
            key={r.value}
            type="button"
            onClick={() => setParam("role", r.value)}
            className={cn(
              "rounded px-2.5 py-1.5 text-xs font-medium transition-colors",
              role === r.value
                ? "bg-secondary text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {r.label}
          </button>
        ))}
      </div>

      <Button
        type="button"
        size="sm"
        variant={inactive ? "default" : "outline"}
        onClick={() => setParam("inactive", inactive ? "" : "1")}
        className="h-9 text-xs"
      >
        {inactive ? "✓ Incluindo inativos" : "Incluir inativos"}
      </Button>
    </div>
  );
}
