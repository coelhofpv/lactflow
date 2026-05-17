"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/**
 * Auto-refresh do dashboard de coleta via Supabase Realtime
 * (subscribe a INSERT/UPDATE/DELETE em Coleta).
 *
 * Requer publication `supabase_realtime` habilitada para Coleta:
 *   Dashboard → Database → Replication
 */
export function ColetaRealtimeRefresher() {
  const router = useRouter();
  const lastRef = useRef(0);

  useEffect(() => {
    const refresh = () => {
      const now = Date.now();
      if (now - lastRef.current < 1000) return;
      lastRef.current = now;
      router.refresh();
    };

    const supabase = createClient();
    const channel = supabase
      .channel("realtime:coleta")
      .on("postgres_changes", { event: "*", schema: "public", table: "Coleta" }, refresh)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [router]);

  return null;
}
