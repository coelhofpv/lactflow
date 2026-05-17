import Link from "next/link";
import { Plus } from "lucide-react";

/** Botão flutuante mobile para registrar embalagem rápido. */
export function MobileFab() {
  return (
    <Link
      href="/embalagem"
      aria-label="Registrar embalagem"
      className="fixed bottom-20 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 ring-4 ring-primary/10 transition-all active:scale-95 md:hidden"
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      <Plus className="h-6 w-6" />
    </Link>
  );
}
