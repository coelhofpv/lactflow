"use client";

import { useEffect, useState } from "react";

export function TvClock() {
  const [time, setTime] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const date = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(time);

  const hh = String(time.getHours()).padStart(2, "0");
  const mm = String(time.getMinutes()).padStart(2, "0");
  const ss = String(time.getSeconds()).padStart(2, "0");

  return (
    <div className="text-right">
      <div className="text-sm uppercase tracking-widest text-white/60 sm:text-base">{date}</div>
      <div className="font-mono text-3xl font-bold tabular tracking-tight sm:text-5xl">
        {hh}:{mm}
        <span className="ml-1 text-base text-white/40 sm:text-2xl">:{ss}</span>
      </div>
    </div>
  );
}
