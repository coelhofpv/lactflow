"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  PackagePlus,
  FileText,
  Users,
  History,
  Tv,
  Settings,
  Activity,
  Milk,
  Route,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { LogoutButton } from "./logout-button";

const PRIMARY = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/embalagem", label: "Embalagem", icon: PackagePlus },
  { href: "/coleta", label: "Coleta", icon: Milk },
  { href: "/dashboard/relatorios", label: "Relatórios", icon: FileText },
];

const COLETA = [
  { href: "/dashboard/coleta", label: "Painel de coleta", icon: Milk },
  { href: "/dashboard/linhas", label: "Linhas", icon: Route },
  { href: "/dashboard/produtores", label: "Produtores", icon: Users },
];

const MANAGEMENT = [
  { href: "/dashboard/operadores", label: "Operadores", icon: Users },
  { href: "/dashboard/auditoria", label: "Auditoria", icon: History },
];

const DISPLAY = [
  { href: "/tv", label: "TV Mode", icon: Tv, external: true },
];

export function Sidebar({ operatorName }: { operatorName?: string }) {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-border bg-card/40 backdrop-blur-sm md:flex md:flex-col">
      <div className="flex h-14 items-center gap-2 border-b border-border px-5">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Activity className="h-4 w-4" />
        </div>
        <span className="font-semibold tracking-tight">LactFlow</span>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        <NavSection title="Operação" items={PRIMARY} pathname={pathname} />
        <NavSection title="Coleta" items={COLETA} pathname={pathname} />
        <NavSection title="Gestão" items={MANAGEMENT} pathname={pathname} />
        <NavSection title="Display" items={DISPLAY} pathname={pathname} />

        <div className="px-2">
          <Link
            href="/dashboard/configuracoes"
            aria-disabled
            onClick={(e) => e.preventDefault()}
            className="group flex cursor-not-allowed items-center gap-3 rounded-md px-2.5 py-2 text-sm text-muted-foreground opacity-50"
          >
            <Settings className="h-4 w-4 shrink-0" />
            <span className="flex-1">Configurações</span>
            <span className="rounded bg-muted px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide">
              em breve
            </span>
          </Link>
        </div>
      </nav>

      <div className="border-t border-border p-3">
        {operatorName && (
          <div className="mb-2 flex items-center gap-2 rounded-md bg-secondary/40 p-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
              {operatorName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Logado</div>
              <div className="truncate text-xs font-semibold">{operatorName}</div>
            </div>
          </div>
        )}
        <LogoutButton variant="full" />
      </div>
    </aside>
  );
}

function NavSection({
  title,
  items,
  pathname,
}: {
  title: string;
  items: { href: string; label: string; icon: React.ComponentType<{ className?: string }>; external?: boolean }[];
  pathname: string;
}) {
  return (
    <div>
      <span className="mb-1 block px-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
        {title}
      </span>
      <div className="space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noopener noreferrer" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-md px-2.5 py-2 text-sm transition-colors",
                active
                  ? "bg-secondary text-secondary-foreground"
                  : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
