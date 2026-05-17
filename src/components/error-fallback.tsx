"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResetButton } from "./reset-button";

/**
 * UI compartilhada para error.tsx boundaries.
 * Mostra a mensagem, a stack (em desenvolvimento), e oferece:
 *  - Tentar novamente (reset() do Next)
 *  - Limpar dados locais e recarregar (mata SW + caches + IDB)
 */
type Props = {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
  scope?: string;
};

export function ErrorFallback({ error, reset, title, scope }: Props) {
  useEffect(() => {
    // Loga stack completa no console pra debug em DevTools / chrome://inspect
    console.error(`[error-boundary${scope ? `:${scope}` : ""}]`, error);
  }, [error, scope]);

  const isProd = process.env.NODE_ENV === "production";

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-4">
      <div className="w-full max-w-md space-y-5 rounded-2xl border border-rose-500/30 bg-rose-500/5 p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-rose-500">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-semibold text-foreground">
              {title ?? "Algo deu errado"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {error.message || "Erro inesperado no aplicativo."}
            </p>
            {error.digest && (
              <p className="mt-1 font-mono text-[10px] text-muted-foreground/60">
                digest: {error.digest}
              </p>
            )}
          </div>
        </div>

        {!isProd && error.stack && (
          <pre className="max-h-56 overflow-auto rounded-md border border-border bg-muted/40 p-3 text-[11px] font-mono leading-relaxed text-muted-foreground">
            {error.stack}
          </pre>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button onClick={reset} className="h-11 gap-2">
            <RefreshCw className="h-4 w-4" />
            Tentar novamente
          </Button>
          <ResetButton className="flex-1" />
        </div>

        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Se o problema persistir após limpar os dados locais, desinstale o app
          (se instalado) e instale novamente pela tela inicial do navegador.
        </p>
      </div>
    </div>
  );
}
