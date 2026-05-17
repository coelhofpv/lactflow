"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Cloud,
  CloudOff,
  Loader2,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSyncQueue } from "@/hooks/use-sync-queue";

/**
 * Badge multi-estado de status operacional:
 *   - Online sem fila         → "Online" verde
 *   - Online sincronizando    → "Sincronizando" amber pulsando
 *   - Online com pendentes    → "N pendentes" amber + botão de sync
 *   - Offline sem fila        → "Offline" cinza
 *   - Offline com pendentes   → "N offline" laranja
 *   - Erros persistentes      → "Erro" vermelho
 */
export function SyncStatus({ variant = "default" }: { variant?: "default" | "compact" }) {
  const { online, pending, status, sync } = useSyncQueue();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="h-7 w-24 animate-pulse rounded-full bg-secondary/60" />;

  const cfg = (() => {
    if (status === "syncing") {
      return {
        label: "Sincronizando",
        tone: "text-amber-500 bg-amber-500/10 border-amber-500/20",
        icon: <Loader2 className="h-3 w-3 animate-spin" />,
      };
    }
    if (!online && pending > 0) {
      return {
        label: `${pending} offline`,
        tone: "text-orange-500 bg-orange-500/10 border-orange-500/20",
        icon: <CloudOff className="h-3 w-3" />,
      };
    }
    if (!online) {
      return {
        label: "Offline",
        tone: "text-muted-foreground bg-muted border-border",
        icon: <CloudOff className="h-3 w-3" />,
      };
    }
    if (pending > 0) {
      return {
        label: `${pending} pendente${pending === 1 ? "" : "s"}`,
        tone: "text-amber-500 bg-amber-500/10 border-amber-500/20",
        icon: <AlertCircle className="h-3 w-3" />,
      };
    }
    return {
      label: "Online",
      tone: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
      icon: <CheckCircle2 className="h-3 w-3" />,
    };
  })();

  const showSyncBtn = online && pending > 0 && status !== "syncing";

  if (variant === "compact") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
          cfg.tone
        )}
        title={cfg.label}
      >
        {cfg.icon}
        <span>{cfg.label}</span>
      </span>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
          cfg.tone
        )}
      >
        {cfg.icon}
        <span className="font-medium">{cfg.label}</span>
      </span>
      {showSyncBtn && (
        <button
          type="button"
          onClick={() => sync()}
          className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-secondary active:scale-[0.97]"
          title="Sincronizar agora"
        >
          <RefreshCw className="h-3 w-3" />
          <span className="hidden sm:inline">Sincronizar</span>
        </button>
      )}
      {!online && pending === 0 && (
        <Cloud className="h-4 w-4 text-muted-foreground/40" aria-hidden />
      )}
    </div>
  );
}
