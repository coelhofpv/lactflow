import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  FileText,
  Factory,
  Milk,
  Users,
  ShieldCheck,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { PulseLogo, BRAND_TAGLINE } from "@/components/pulse-logo";
import { cn } from "@/lib/utils";

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* fundo industrial: grade + glow emerald */}
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.35]" aria-hidden />
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl"
        aria-hidden
      />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" aria-label="LactFlow Pulse · início">
          <PulseLogo size="md" />
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard"
            className="hidden text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline"
          >
            Painel
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-6 pb-24 pt-12 sm:pt-20">
        <section className="flex flex-col items-center text-center">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/5 px-3 py-1 text-xs font-medium text-emerald-500 backdrop-blur">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/70" />
              <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-500" />
            </span>
            Sistema ao vivo
          </span>

          <h1 className="max-w-4xl text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
            <span className="text-foreground">LactFlow</span>{" "}
            <span className="bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text font-light text-transparent">
              Pulse
            </span>
          </h1>
          <p className="mt-3 max-w-2xl text-balance text-base font-medium text-muted-foreground sm:text-xl">
            {BRAND_TAGLINE}.
          </p>
          <p className="mt-5 max-w-xl text-balance text-sm text-muted-foreground/80 sm:text-base">
            Embalagem e coleta em tempo real, do chão de fábrica ao painel do
            gestor. Mobile-first, offline-first, premium.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/embalagem"
              className={cn(buttonVariants({ size: "lg" }), "h-12 gap-2 px-5 text-sm font-semibold")}
            >
              Iniciar embalagem
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/coleta"
              className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "h-12 gap-2 px-5 text-sm font-semibold"
              )}
            >
              <Milk className="h-4 w-4" />
              Coleta de leite
            </Link>
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ size: "lg", variant: "ghost" }),
                "h-12 px-5 text-sm font-semibold"
              )}
            >
              Ver painel
            </Link>
          </div>
        </section>

        <section className="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FeatureCard
            icon={<Factory className="h-4 w-4" />}
            title="Chão de fábrica"
            description="UI touch, botões grandes, funciona com Wi-Fi instável."
          />
          <FeatureCard
            icon={<Milk className="h-4 w-4" />}
            title="Coleta por linha"
            description="115+ produtores reais, busca rápida, upsert por dia/período."
          />
          <FeatureCard
            icon={<ClipboardList className="h-4 w-4" />}
            title="Embalagem"
            description="Mussarela, meia cura, palito, nozinho, provolone e mais."
          />
          <FeatureCard
            icon={<FileText className="h-4 w-4" />}
            title="Relatórios PDF"
            description="Diário, semanal, mensal e anual em segundos."
          />
        </section>

        <section className="mt-12 rounded-2xl border border-border bg-card/60 p-6 backdrop-blur sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">Sistema operacional</p>
                <p className="text-xs text-muted-foreground">
                  Schema sincronizado · banco em sync · realtime ativo · auditoria gravando.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard"
                className={cn(buttonVariants({ variant: "outline" }), "h-10 gap-1.5 text-sm")}
              >
                Painel
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/login"
                className={cn(buttonVariants({}), "h-10 gap-1.5 text-sm")}
              >
                Entrar
                <Users className="h-3.5 w-3.5" />
              </Link>
            </div>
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

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card/60 p-5 backdrop-blur transition-colors hover:border-emerald-500/30 hover:bg-card">
      <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-500">
        {icon}
      </div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
    </div>
  );
}
