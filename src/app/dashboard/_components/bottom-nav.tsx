"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, PackagePlus, FileText, Milk, Boxes } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/dashboard", label: "Painel", icon: LayoutDashboard },
  { href: "/embalagem", label: "Embalar", icon: PackagePlus },
  { href: "/coleta", label: "Coleta", icon: Milk },
  { href: "/estoque", label: "Estoque", icon: Boxes },
  { href: "/dashboard/relatorios", label: "Relat.", icon: FileText },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto grid max-w-5xl grid-cols-5">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-medium transition-colors",
                active ? "text-foreground" : "text-muted-foreground"
              )}
            >
              <div
                className={cn(
                  "flex h-8 w-10 items-center justify-center rounded-full transition-colors",
                  active && "bg-secondary"
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
