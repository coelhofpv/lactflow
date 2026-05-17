import Link from "next/link";
import { WifiOff, PackagePlus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ReloadButton } from "./_components/reload-button";
import { cn } from "@/lib/utils";

export const dynamic = "force-static";

export default function OfflinePage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 py-12">
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-amber-500/10 blur-3xl"
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-30" aria-hidden />

      <div className="relative z-10 w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-500">
          <WifiOff className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Você está offline
        </h1>
        <p className="mt-3 text-balance text-sm text-muted-foreground sm:text-base">
          Sem conexão com a internet.{" "}
          <strong className="text-foreground">
            Os lançamentos continuam funcionando
          </strong>{" "}
          e são sincronizados automaticamente quando a rede voltar.
        </p>

        <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link
            href="/embalagem"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-12 gap-2 px-5 text-sm font-semibold"
            )}
          >
            <PackagePlus className="h-4 w-4" />
            Ir para embalagem
          </Link>
          <ReloadButton />
        </div>

        <div className="mt-10 rounded-xl border border-border bg-card/60 p-4 text-left text-xs text-muted-foreground backdrop-blur">
          <p className="mb-1.5 font-semibold text-foreground">Modo degradado ativo</p>
          <ul className="space-y-1">
            <li>• Lançamentos ficam salvos no aparelho</li>
            <li>• Sincronizam quando a Wi-Fi voltar</li>
            <li>• Sem perda de dados, sem duplicidade</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
