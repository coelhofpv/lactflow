import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { SyncStatus } from "@/components/sync-status";
import { PulseLogo } from "@/components/pulse-logo";
import { LogoutButton } from "./logout-button";

export function DashboardHeader({ operatorName }: { operatorName?: string }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/80 px-4 backdrop-blur md:px-6">
      {/* Mobile brand */}
      <Link href="/" className="md:hidden" aria-label="LactFlow Pulse · início">
        <PulseLogo size="sm" />
      </Link>

      {/* Desktop: saudação ao operador */}
      <div className="hidden items-center gap-2 md:flex">
        {operatorName && (
          <span className="text-xs text-muted-foreground">
            Olá, <span className="font-semibold text-foreground">{operatorName}</span>
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <SyncStatus />
        <ThemeToggle />
        <LogoutButton variant="icon" />
      </div>
    </header>
  );
}
