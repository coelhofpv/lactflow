import Link from "next/link";
import { Plus } from "lucide-react";

/** Botão flutuante mobile para registrar embalagem rápido. */
export function MobileFab() {
  return (
    <Link
      href="/embalagem"
      aria-label="Registrar embalagem"
      className="fixed bottom-20 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground md:hidden"
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      <Plus className="h-6 w-6" />
    </Link>
  );
}
