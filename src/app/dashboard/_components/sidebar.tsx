"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, PackagePlus, FileText, Boxes, Settings, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/embalagem", label: "Embalagem", icon: PackagePlus },
  { href: "/dashboard/produtos", label: "Produtos", icon: Boxes, soon: true },
  { href: "/dashboard/relatorios", label: "Relatórios", icon: FileText, soon: true },
  { href: "/dashboard/configuracoes", label: "Configurações", icon: Settings, soon: true },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-border bg-card/40 backdrop-blur-sm md:flex md:flex-col">
      <div className="flex h-14 items-center gap-2 border-b border-border px-5">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Activity className="h-4 w-4" />
        </div>
        <span className="font-semibold tracking-tight">LactFlow</span>
      </div>

      <nav className="flex-1 space-y-0.5 px-3 py-4">
        <span className="mb-1 block px-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Operação
        </span>
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-disabled={item.soon}
              tabIndex={item.soon ? -1 : 0}
              onClick={(e) => item.soon && e.preventDefault()}
              className={cn(
                "group flex items-center gap-3 rounded-md px-2.5 py-2 text-sm transition-colors",
                active
                  ? "bg-secondary text-secondary-foreground"
                  : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                item.soon && "cursor-not-allowed opacity-50"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1">{item.label}</span>
              {item.soon && (
                <span className="rounded bg-muted px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide text-muted-foreground">
                  em breve
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-3">
        <div className="rounded-lg border border-border bg-secondary/40 p-3">
          <div className="mb-1 flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              ao vivo
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Conectado ao banco. Métricas atualizam a cada acesso.
          </p>
        </div>
      </div>
    </aside>
  );
}
