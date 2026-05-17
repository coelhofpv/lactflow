"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

type EntryRow = {
  id: string;
  productName: string;
  type: "PIECE" | "WEIGHT" | "WEIGHT_PACKAGED";
  quantity: number | null;
  weightKg: string | number | null;
  packageSize: number | null;
  operator: string;
};

const fmtInt = (n: number | null) => (n == null ? "—" : new Intl.NumberFormat("pt-BR").format(n));
const fmtKg = (n: number) =>
  `${new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 3, maximumFractionDigits: 3,
  }).format(n)} kg`;

function summarize(e: EntryRow): string {
  if (e.type === "PIECE") return `${fmtInt(e.quantity)} peças`;
  if (e.type === "WEIGHT") return fmtKg(Number(e.weightKg ?? 0));
  return `${fmtInt(e.quantity)}× ${e.packageSize}g · ${fmtKg(Number(e.weightKg ?? 0))}`;
}

/**
 * Refresh realtime + notificações toast.
 *
 * Requer publication `supabase_realtime` habilitada para ProductionEntry.
 *   Supabase Dashboard → Database → Replication
 */
export function RealtimeRefresher({ currentOperator }: { currentOperator?: string }) {
  const router = useRouter();
  const lastRefreshRef = useRef(0);
  const recentToastsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const refresh = () => {
      const now = Date.now();
      if (now - lastRefreshRef.current < 800) return;
      lastRefreshRef.current = now;
      router.refresh();
    };

    const supabase = createClient();
    const channel = supabase
      .channel("realtime:production-entry")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "ProductionEntry" },
        (payload) => {
          const row = payload.new as EntryRow;
          // Anti-duplicação em janela curta
          if (recentToastsRef.current.has(row.id)) return;
          recentToastsRef.current.add(row.id);
          setTimeout(() => recentToastsRef.current.delete(row.id), 3000);

          // Não toast pro próprio operador (já viu o toast local do dialog)
          if (currentOperator && row.operator === currentOperator) {
            refresh();
            return;
          }

          toast.success(`${row.productName} embalado`, {
            description: `${summarize(row)} · ${row.operator}`,
          });
          refresh();
        }
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "ProductionEntry" },
        () => refresh()
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "ProductionEntry" },
        () => refresh()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [router, currentOperator]);

  return null;
}
