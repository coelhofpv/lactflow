"use client";

import { RefreshCw } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ReloadButton() {
  return (
    <button
      type="button"
      onClick={() => window.location.reload()}
      className={cn(
        buttonVariants({ size: "lg", variant: "outline" }),
        "h-12 gap-2 px-5 text-sm font-semibold"
      )}
    >
      <RefreshCw className="h-4 w-4" />
      Tentar reconectar
    </button>
  );
}
