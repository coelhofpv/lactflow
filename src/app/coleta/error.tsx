"use client";

import { ErrorFallback } from "@/components/error-fallback";

export default function ColetaError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorFallback error={error} reset={reset} scope="coleta" title="Erro na tela de coleta" />
  );
}
