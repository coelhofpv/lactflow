"use client";

import { useState } from "react";
import { Loader2, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * "Reset operacional": limpa caches do navegador, desregistra service workers
 * e apaga IndexedDB. Útil quando o app instalado (PWA) entra em estado ruim
 * por causa de JS antigo cacheado.
 *
 * Em mobile: aparece no error boundary. Em desktop: também pode ser exposto
 * em algum menu de admin.
 */
export function ResetButton({ label = "Limpar dados locais e recarregar", className }: { label?: string; className?: string }) {
  const [busy, setBusy] = useState(false);

  const reset = async () => {
    setBusy(true);
    try {
      // 1) Desregistra todos os service workers
      if ("serviceWorker" in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
      // 2) Apaga todos os caches do Cache Storage
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      // 3) Apaga IndexedDB do app
      if ("indexedDB" in window && indexedDB.databases) {
        try {
          const dbs = await indexedDB.databases();
          await Promise.all(
            dbs
              .filter((d) => d.name)
              .map(
                (d) =>
                  new Promise<void>((resolve) => {
                    const req = indexedDB.deleteDatabase(d.name!);
                    req.onsuccess = req.onerror = req.onblocked = () => resolve();
                  })
              )
          );
        } catch {
          // Safari iOS não suporta databases() — ignora
        }
      }
    } finally {
      // 4) Hard reload — também derruba cache HTTP do browser
      window.location.reload();
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      onClick={reset}
      disabled={busy}
      className={cn("h-11 gap-2", className)}
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCw className="h-4 w-4" />}
      {busy ? "Limpando..." : label}
    </Button>
  );
}
