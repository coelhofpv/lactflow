"use client";

import { useEffect, useState } from "react";
import { Wifi, WifiOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Status = "connecting" | "live" | "offline";

export function LiveIndicator() {
  const [status, setStatus] = useState<Status>("connecting");

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("realtime:status-probe")
      .on("postgres_changes", { event: "*", schema: "public", table: "ProductionEntry" }, () => {})
      .subscribe((s) => {
        if (s === "SUBSCRIBED") setStatus("live");
        else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT" || s === "CLOSED") setStatus("offline");
        else setStatus("connecting");
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const cfg = {
    live: {
      label: "Ao vivo",
      dot: "bg-emerald-500",
      ring: "ring-emerald-500/20",
      icon: <Wifi className="h-3 w-3 text-emerald-500" />,
      tone: "text-emerald-500",
      animate: "animate-pulse",
    },
    connecting: {
      label: "Conectando",
      dot: "bg-amber-500",
      ring: "ring-amber-500/20",
      icon: <Wifi className="h-3 w-3 text-amber-500" />,
      tone: "text-amber-500",
      animate: "animate-pulse",
    },
    offline: {
      label: "Sem realtime",
      dot: "bg-muted-foreground",
      ring: "ring-muted-foreground/20",
      icon: <WifiOff className="h-3 w-3 text-muted-foreground" />,
      tone: "text-muted-foreground",
      animate: "",
    },
  }[status];

  return (
    <div
      className={`hidden items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-xs ${cfg.tone} md:flex`}
      title={
        status === "offline"
          ? "Realtime indisponível — ative a publication 'supabase_realtime' para ProductionEntry no Supabase"
          : undefined
      }
    >
      <span className={`relative flex h-1.5 w-1.5 ${cfg.animate}`}>
        <span className={`absolute inset-0 rounded-full ring-2 ${cfg.ring}`} />
        <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      </span>
      <span className="font-medium">{cfg.label}</span>
    </div>
  );
}
