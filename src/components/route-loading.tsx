import { PulseLogo } from "./pulse-logo";

export function RouteLoading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 bg-background text-foreground">
      <PulseLogo variant="icon" size="lg" />
      <span className="text-xs uppercase tracking-widest text-muted-foreground">
        carregando…
      </span>
    </div>
  );
}
