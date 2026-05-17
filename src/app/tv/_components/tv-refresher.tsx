"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/**
 * Atualiza o TV Mode em duas frentes:
 *  - Realtime: subscribe em ProductionEntry (instantâneo)
 *  - Polling fallback: refresh a cada 10s (rede instável)
 */
export function TvRefresher() {
  const router = useRouter();

  useEffect(() => {
    let lastRefresh = 0;
    const refresh = () => {
      const now = Date.now();
      if (now - lastRefresh < 1000) return;
      lastRefresh = now;
      router.refresh();
    };

    // Realtime
    const supabase = createClient();
    const channel = supabase
      .channel("tv:production-entry")
      .on("postgres_changes", { event: "*", schema: "public", table: "ProductionEntry" }, refresh)
      .subscribe();

    // Polling fallback
    const pollId = setInterval(refresh, 10_000);

    return () => {
      clearInterval(pollId);
      supabase.removeChannel(channel);
    };
  }, [router]);

  return null;
}
