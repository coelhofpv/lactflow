"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import {
  AlertCircle,
  CloudOff,
  Loader2,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { listPending, removeEntry, clearAll, type PendingEntry } from "@/lib/offline/queue";
import { SYNC_EVENT } from "@/lib/offline/sync";
import { useSyncQueue } from "@/hooks/use-sync-queue";
import { Button } from "@/components/ui/button";
import { fmtInt, fmtKg, fmtRelative } from "@/lib/format";
import { findProduct } from "@/lib/constants/products";

export function PendingEntries() {
  const { online, status, sync } = useSyncQueue();
  const [items, setItems] = useState<PendingEntry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [removing, startRemove] = useTransition();

  const refresh = useCallback(async () => {
    if (typeof window === "undefined") return;
    try {
      setItems(await listPending());
    } catch (err) {
      // IDB indisponível (Safari modo privado, embedded browsers etc)
      console.warn("[pending-entries] listPending falhou:", err);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    setMounted(true);
    refresh();
    const onSync = () => refresh();
    window.addEventListener(SYNC_EVENT, onSync);
    return () => window.removeEventListener(SYNC_EVENT, onSync);
  }, [refresh]);

  // Não renderiza nada no SSR/primeiro paint — evita hydration mismatch
  if (!mounted || !loaded || items.length === 0) return null;

  const handleDiscard = (clientId: string, name: string) => {
    if (!confirm(`Descartar lançamento de "${name}"? Esta ação não pode ser desfeita.`)) return;
    startRemove(async () => {
      await removeEntry(clientId);
      toast.info("Lançamento descartado");
      window.dispatchEvent(new CustomEvent(SYNC_EVENT));
    });
  };

  const handleClearAll = () => {
    if (!confirm(`Descartar TODOS os ${items.length} lançamentos pendentes? Essa ação não pode ser desfeita.`)) return;
    startRemove(async () => {
      await clearAll();
      toast.warning("Fila offline limpa");
      window.dispatchEvent(new CustomEvent(SYNC_EVENT));
    });
  };

  return (
    <section
      aria-labelledby="pendentes-heading"
      className="overflow-hidden rounded-2xl border border-amber-500/30 bg-amber-500/5"
    >
      {/* Header */}
      <header className="flex items-center justify-between gap-2 border-b border-amber-500/20 bg-amber-500/10 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-amber-500/20 text-amber-500">
            <CloudOff className="h-4 w-4" />
          </span>
          <div>
            <h2 id="pendentes-heading" className="text-sm font-semibold text-foreground">
              {items.length} {items.length === 1 ? "lançamento pendente" : "lançamentos pendentes"}
            </h2>
            <p className="text-[11px] text-muted-foreground">
              {online
                ? "Aguardando sincronização com o servidor"
                : "Salvos no aparelho — sincronizam quando a rede voltar"}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {online && (
            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={() => sync()}
              disabled={status === "syncing"}
              className="h-8 gap-1 text-xs"
            >
              {status === "syncing" ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <RefreshCw className="h-3 w-3" />
              )}
              <span className="hidden sm:inline">
                {status === "syncing" ? "Sincronizando" : "Sincronizar"}
              </span>
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClearAll}
            disabled={removing}
            className="h-8 text-xs text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="mr-1 h-3 w-3" /> Limpar
          </Button>
        </div>
      </header>

      {/* Lista */}
      <ul className="divide-y divide-amber-500/15">
        {items.map((item) => {
          const product = findProduct(item.productSlug);
          const errored = item.status === "error" || item.attempts >= 3;
          return (
            <li
              key={item.clientId}
              className="flex items-center gap-3 px-4 py-3 sm:px-5"
            >
              <span
                className={`h-9 w-1.5 shrink-0 rounded-full bg-gradient-to-b ${
                  product?.accent ?? "from-amber-500 to-amber-700"
                }`}
                aria-hidden
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate font-semibold">{item.productName}</span>
                  <StatusBadge status={item.status} attempts={item.attempts} />
                </div>
                <div className="mt-0.5 truncate text-xs text-muted-foreground tabular">
                  {summarize(item)} · {item.operator} · {fmtRelative(new Date(item.createdAt))}
                </div>
                {errored && item.lastError && (
                  <div className="mt-1 inline-flex items-start gap-1 rounded bg-rose-500/10 px-1.5 py-0.5 text-[10px] text-rose-500">
                    <AlertCircle className="mt-0.5 h-2.5 w-2.5 shrink-0" />
                    <span className="truncate">{item.lastError}</span>
                  </div>
                )}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Descartar"
                disabled={removing}
                onClick={() => handleDiscard(item.clientId, item.productName)}
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function StatusBadge({ status, attempts }: { status: PendingEntry["status"]; attempts: number }) {
  if (status === "syncing") {
    return (
      <span className="inline-flex items-center gap-0.5 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-amber-500">
        <Loader2 className="h-2.5 w-2.5 animate-spin" /> enviando
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-rose-500">
        erro · {attempts}×
      </span>
    );
  }
  return (
    <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-amber-500">
      pendente{attempts > 0 ? ` · ${attempts}×` : ""}
    </span>
  );
}

function summarize(item: PendingEntry): string {
  if (item.type === "PIECE") return `${fmtInt(item.quantity)} peças`;
  if (item.type === "WEIGHT") return fmtKg(item.weightKg ?? 0);
  return `${fmtInt(item.quantity)}× ${item.packageSize}g · ${fmtKg(item.weightKg ?? 0)}`;
}
