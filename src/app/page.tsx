import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { PulseLogo, BRAND_TAGLINE } from "@/components/pulse-logo";
import { cn } from "@/lib/utils";

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* glow/grid removidos no debug (compositor instável) */}
      <div
        className="hidden"
        aria-hidden
      />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" aria-label="LactFlow Pulse · início">
          <PulseLogo size="md" />
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="hidden text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline"
          >
            Painel
          </Link>
          <Link
            href="/login"
            className={cn(buttonVariants({ size: "sm" }), "h-9 px-3 text-xs font-semibold")}
          >
            Entrar
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-6 pb-24 pt-12 sm:pt-20">
        <section className="flex flex-col items-center text-center">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/5 px-3 py-1 text-xs font-medium text-emerald-500">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Sistema ao vivo
          </span>

          <h1 className="max-w-4xl text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
            <span className="text-foreground">LactFlow</span>{" "}
            <span className="font-light text-emerald-500">Pulse</span>
          </h1>
          <p className="mt-3 max-w-2xl text-balance text-base font-medium text-muted-foreground sm:text-xl">
            {BRAND_TAGLINE}.
          </p>
          <p className="mt-5 max-w-xl text-balance text-sm text-muted-foreground/80 sm:text-base">
            Embalagem e coleta em tempo real, do chão de fábrica ao painel do
            gestor. Mobile-first, offline-first, premium.
          </p>

          <div className="mt-8 flex items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "h-12 min-w-[140px] px-6 text-sm font-semibold"
              )}
            >
              Painel
            </Link>
            <Link
              href="/login"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-12 min-w-[140px] gap-2 px-6 text-sm font-semibold"
              )}
            >
              Entrar
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

      </main>

      <footer className="relative z-10 border-t border-border/60 py-6 text-center text-xs text-muted-foreground">
        <PulseLogo size="sm" className="inline-flex" />
        <span className="ml-2">· feito para o chão de fábrica</span>
      </footer>
    </div>
  );
}

