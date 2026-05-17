"use client";

import { Delete } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  onChange: (v: string) => void;
  length?: number;
  disabled?: boolean;
};

export function NumericKeypad({ value, onChange, length = 4, disabled }: Props) {
  const append = (digit: string) => {
    if (disabled) return;
    if (value.length >= length) return;
    onChange(value + digit);
  };
  const backspace = () => {
    if (disabled) return;
    onChange(value.slice(0, -1));
  };
  const clear = () => {
    if (disabled) return;
    onChange("");
  };

  return (
    <div className="space-y-5">
      {/* Display dos dígitos como bolinhas */}
      <div className="flex justify-center gap-3">
        {Array.from({ length }).map((_, i) => {
          const filled = i < value.length;
          return (
            <div
              key={i}
              className={cn(
                "h-4 w-4 rounded-full border-2 transition-all sm:h-5 sm:w-5",
                filled
                  ? "border-primary bg-primary"
                  : "border-border bg-transparent"
              )}
              aria-label={filled ? "preenchido" : "vazio"}
            />
          );
        })}
      </div>

      {/* Keypad 3x4 */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <KeyButton key={d} onClick={() => append(d)} disabled={disabled}>
            {d}
          </KeyButton>
        ))}
        <KeyButton variant="ghost" onClick={clear} disabled={disabled || value.length === 0}>
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Limpar
          </span>
        </KeyButton>
        <KeyButton onClick={() => append("0")} disabled={disabled}>0</KeyButton>
        <KeyButton variant="ghost" onClick={backspace} disabled={disabled || value.length === 0}>
          <Delete className="h-6 w-6" />
        </KeyButton>
      </div>
    </div>
  );
}

function KeyButton({
  children,
  onClick,
  disabled,
  variant = "default",
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  variant?: "default" | "ghost";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex h-16 items-center justify-center rounded-xl border text-2xl font-semibold tabular transition-all sm:h-18",
        "active:scale-[0.96]",
        "disabled:cursor-not-allowed disabled:opacity-40",
        variant === "default"
          ? "border-border bg-secondary text-foreground hover:bg-secondary/80"
          : "border-transparent bg-transparent hover:bg-secondary/40"
      )}
    >
      {children}
    </button>
  );
}
