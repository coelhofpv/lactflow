"use client";

import { ErrorFallback } from "@/components/error-fallback";

export default function EmbalagemError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorFallback
      error={error}
      reset={reset}
      scope="embalagem"
      title="Erro na tela de embalagem"
    />
  );
}
