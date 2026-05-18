import { Activity } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Identidade visual do LactFlow Pulse.
 *
 * Marca: "LactFlow Pulse" com dot emerald pulsante representando o "Pulse".
 * Direção: industrial premium, dark emerald, ultra-clean (Linear/Stripe/Palantir).
 *
 * Variantes:
 *   - icon:    só o quadrado com Activity + dot (mobile / muito apertado)
 *   - default: ícone + "LactFlow Pulse" inline
 *   - stacked: ícone acima, nome + tagline embaixo (login/landing hero)
 */
type Props = {
  variant?: "icon" | "default" | "stacked";
  size?: "sm" | "md" | "lg" | "xl";
  showTagline?: boolean;
  className?: string;
};

const SIZE = {
  sm: { box: "h-6 w-6", icon: "h-3 w-3", text: "text-xs", pulse: "h-1 w-1", gap: "gap-1.5" },
  md: { box: "h-8 w-8", icon: "h-4 w-4", text: "text-sm", pulse: "h-1.5 w-1.5", gap: "gap-2" },
  lg: { box: "h-10 w-10", icon: "h-5 w-5", text: "text-base", pulse: "h-2 w-2", gap: "gap-2.5" },
  xl: { box: "h-12 w-12", icon: "h-6 w-6", text: "text-lg", pulse: "h-2 w-2", gap: "gap-3" },
} as const;

export function PulseLogo({
  variant = "default",
  size = "md",
  showTagline = false,
  className,
}: Props) {
  const s = SIZE[size];

  const mark = (
    <div className={cn("relative flex items-center justify-center rounded-md bg-emerald-500/10 text-emerald-500", s.box)}>
      <Activity className={s.icon} aria-hidden />
      {/* dot pulsante — o "Pulse" */}
      <span
        className={cn(
          "absolute right-0 top-0 -translate-y-1/3 translate-x-1/3 rounded-full bg-emerald-500 ring-2 ring-background",
          s.pulse
        )}
        aria-hidden
      >
        <span className={cn("absolute inset-0 animate-ping rounded-full bg-emerald-500/70", s.pulse)} />
      </span>
    </div>
  );

  if (variant === "icon") {
    return <span className={cn("inline-flex", className)} aria-label="LactFlow Pulse">{mark}</span>;
  }

  if (variant === "stacked") {
    return (
      <div className={cn("flex flex-col items-center text-center", className)}>
        {mark}
        <div className="mt-3 flex items-baseline gap-1.5">
          <span className="text-lg font-semibold tracking-tight sm:text-xl">LactFlow</span>
          <span className="text-lg font-light tracking-tight text-emerald-500 sm:text-xl">Pulse</span>
        </div>
        {showTagline && (
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            O pulso da produção leiteira
          </p>
        )}
      </div>
    );
  }

  return (
    <span className={cn("inline-flex items-center", s.gap, className)} aria-label="LactFlow Pulse">
      {mark}
      <span className={cn("flex items-baseline gap-1 font-semibold tracking-tight", s.text)}>
        <span>LactFlow</span>
        <span className="font-light text-emerald-500">Pulse</span>
      </span>
    </span>
  );
}

export const BRAND_NAME = "LactFlow Pulse";
export const BRAND_TAGLINE = "O pulso da produção leiteira";
