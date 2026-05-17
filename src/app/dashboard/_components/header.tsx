import Link from "next/link";
import { Activity } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { LiveIndicator } from "./live-indicator";

export function DashboardHeader() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/80 px-4 backdrop-blur md:px-6">
      {/* Mobile brand */}
      <Link href="/" className="flex items-center gap-2 md:hidden">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Activity className="h-4 w-4" />
        </div>
        <span className="text-sm font-semibold">LactFlow</span>
      </Link>

      {/* Desktop spacer */}
      <div className="hidden md:block" />

      <div className="flex items-center gap-2">
        <LiveIndicator />
        <ThemeToggle />
      </div>
    </header>
  );
}
