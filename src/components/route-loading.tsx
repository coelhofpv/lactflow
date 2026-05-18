import { Loader2 } from "lucide-react";
import { PulseLogo } from "./pulse-logo";

export function RouteLoading({ label = "Carregando..." }: { label?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background text-foreground">
      <PulseLogo size="xl" />
      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
        <span>{label}</span>
      </div>
    </div>
  );
}
