"use client";

import { useEffect, useState } from "react";

export function useNetworkStatus() {
  // Default true para SSR (evita flash "offline" no first paint)
  const [online, setOnline] = useState<boolean>(true);

  useEffect(() => {
    setOnline(typeof navigator === "undefined" ? true : navigator.onLine);

    const onUp = () => setOnline(true);
    const onDown = () => setOnline(false);

    window.addEventListener("online", onUp);
    window.addEventListener("offline", onDown);
    return () => {
      window.removeEventListener("online", onUp);
      window.removeEventListener("offline", onDown);
    };
  }, []);

  return online;
}
