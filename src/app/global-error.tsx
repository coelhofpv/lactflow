"use client";

/**
 * Captura erros que escapam até o root layout (raríssimo, mas crítico).
 * Precisa renderizar <html><body> próprios — não pode reutilizar o root layout.
 */
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[global-error]", error);
  }, [error]);

  const handleReset = async () => {
    try {
      if ("serviceWorker" in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } finally {
      window.location.reload();
    }
  };

  return (
    <html lang="pt-BR">
      <body style={{ margin: 0, background: "#0a0a0b", color: "#fafafa", fontFamily: "system-ui, sans-serif", minHeight: "100vh" }}>
        <div style={{ maxWidth: 480, margin: "10vh auto", padding: 24, borderRadius: 16, border: "1px solid #27272a", background: "#18181b" }}>
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>Erro crítico</h1>
          <p style={{ marginTop: 8, color: "#a1a1aa", fontSize: 14 }}>
            {error.message || "O aplicativo encontrou um erro inesperado."}
          </p>
          {error.digest && (
            <p style={{ marginTop: 4, fontFamily: "monospace", fontSize: 11, color: "#71717a" }}>digest: {error.digest}</p>
          )}
          {error.stack && process.env.NODE_ENV !== "production" && (
            <pre style={{ marginTop: 12, padding: 12, background: "#09090b", border: "1px solid #27272a", borderRadius: 8, fontSize: 11, fontFamily: "monospace", overflow: "auto", maxHeight: 200, color: "#a1a1aa" }}>
              {error.stack}
            </pre>
          )}
          <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
            <button
              onClick={reset}
              style={{ padding: "10px 16px", borderRadius: 8, border: "none", background: "#10b981", color: "#06120c", fontWeight: 600, cursor: "pointer" }}
            >
              Tentar novamente
            </button>
            <button
              onClick={handleReset}
              style={{ padding: "10px 16px", borderRadius: 8, border: "1px solid #27272a", background: "transparent", color: "#fafafa", cursor: "pointer" }}
            >
              Limpar cache e recarregar
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
