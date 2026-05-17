"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/**
 * Escuta INSERT/UPDATE/DELETE em ProductionEntry via Supabase Realtime
 * e dispara router.refresh() para revalidar Server Components.
 *
 * Requer que a tabela esteja na publication `supabase_realtime`:
 *   Supabase Dashboard → Database → Replication → supabase_realtime → ProductionEntry
 */
export function RealtimeRefresher() {
  const router = useRouter();
  const lastRefreshRef = useRef(0);

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel("realtime:production-entry")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "ProductionEntry" },
        () => {
          // throttle: refresha no máximo 1x a cada 800ms
          const now = Date.now();
          if (now - lastRefreshRef.current < 800) return;
          lastRefreshRef.current = now;
          router.refresh();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [router]);

  return null;
}
