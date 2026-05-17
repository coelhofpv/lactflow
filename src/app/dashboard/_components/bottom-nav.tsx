"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, PackagePlus, FileText, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/embalagem", label: "Embalar", icon: PackagePlus },
  { href: "/dashboard/relatorios", label: "Relatórios", icon: FileText, soon: true },
  { href: "/dashboard/configuracoes", label: "Ajustes", icon: Settings, soon: true },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto grid max-w-5xl grid-cols-4">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={(e) => item.soon && e.preventDefault()}
              aria-disabled={item.soon}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                active ? "text-foreground" : "text-muted-foreground",
                item.soon && "opacity-50"
              )}
            >
              <div
                className={cn(
                  "flex h-9 w-12 items-center justify-center rounded-full transition-colors",
                  active && "bg-secondary"
                )}
              >
                <Icon className="h-5 w-5" />
              </div>
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
