"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { countPending } from "@/lib/offline/queue";
import { syncQueue, SYNC_EVENT } from "@/lib/offline/sync";
import { useNetworkStatus } from "./use-network-status";

type Status = "idle" | "syncing";

export function useSyncQueue() {
  const online = useNetworkStatus();
  const [pending, setPending] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const refreshedAt = useRef(0);

  const refreshCount = useCallback(async () => {
    try {
      setPending(await countPending());
    } catch {
      // IDB ainda não disponível (SSR / browser sem suporte) — ok
    }
  }, []);

  // Sincronização — manual ou automática
  const sync = useCallback(async (silent = false) => {
    if (status === "syncing") return;
    setStatus("syncing");
    try {
      const res = await syncQueue();

      if (res.sessionExpired) {
        toast.error("Sessão expirada", {
          description: "Faça login novamente para sincronizar os lançamentos pendentes.",
          duration: 8000,
          action: {
            label: "Entrar",
            onClick: () => {
              window.location.href = "/login?next=/embalagem";
            },
          },
        });
      } else if (!silent && (res.succeeded > 0 || res.failed > 0)) {
        if (res.succeeded > 0) {
          toast.success(`${res.succeeded} ${res.succeeded === 1 ? "lançamento sincronizado" : "lançamentos sincronizados"}`);
        }
        if (res.failed > 0) {
          toast.warning(`${res.failed} ${res.failed === 1 ? "lançamento falhou" : "lançamentos falharam"}`, {
            description: "Vamos tentar de novo em alguns segundos.",
          });
        }
      }
      setPending(res.remaining);
    } finally {
      setStatus("idle");
    }
  }, [status]);

  // Carrega contagem inicial + escuta evento global
  useEffect(() => {
    refreshCount();
    const onSync = () => {
      refreshCount();
      refreshedAt.current = Date.now();
    };
    window.addEventListener(SYNC_EVENT, onSync);
    return () => window.removeEventListener(SYNC_EVENT, onSync);
  }, [refreshCount]);

  // Quando volta online: sync automático e toast
  useEffect(() => {
    if (!online) return;
    (async () => {
      const n = await countPending();
      if (n > 0) {
        toast.success("Conexão restabelecida", {
          description: `Sincronizando ${n} ${n === 1 ? "lançamento" : "lançamentos"}…`,
        });
        sync(true);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  // Retry periódico quando offline com itens na fila
  useEffect(() => {
    if (!online || pending === 0) return;
    const id = setInterval(() => {
      sync(true);
    }, 30_000);
    return () => clearInterval(id);
  }, [online, pending, sync]);

  return {
    online,
    pending,
    status,
    sync: () => sync(false),
    refresh: refreshCount,
  };
}
