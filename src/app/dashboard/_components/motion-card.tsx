import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

type Props = HTMLAttributes<HTMLDivElement> & { delay?: number };

/**
 * Card "premium" sem runtime animation engine.
 * - sem framer-motion
 * - sem keyframes / transform / opacity animado
 * - apenas hover CSS leve (border, shadow)
 *
 * Mantém o nome MotionCard por compat com 11 call sites.
 * Prop `delay` aceita mas ignorada (era usada pelo stagger anterior).
 */
export function MotionCard({ delay: _delay, className, children, ...rest }: Props) {
  void _delay;
  return (
    <div
      className={cn("rounded-xl border border-white/10 bg-card", className)}
      {...rest}
    >
      {children}
    </div>
  );
}
