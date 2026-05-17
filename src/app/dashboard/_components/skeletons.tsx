import { cn } from "@/lib/utils";

function Box({ className }: { className?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-md bg-secondary/60 shimmer", className)} />
  );
}

export function StatsRowSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-border bg-card p-5">
          <Box className="h-3 w-20" />
          <Box className="mt-4 h-9 w-28" />
          <Box className="mt-2 h-3 w-24" />
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton({ height = "h-64" }: { height?: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <Box className="h-4 w-48" />
      <Box className={cn("mt-4 w-full", height)} />
    </div>
  );
}

export function ListSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <Box className="h-4 w-40" />
      <div className="mt-5 space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Box className="h-3 w-full max-w-[60%]" />
            <Box className="h-1.5 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
