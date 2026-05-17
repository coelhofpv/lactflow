import Link from "next/link";
import { Activity, ArrowRight, ClipboardList, FileText, Factory, Users, ShieldCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* fundo: grade + glow */}
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.35]" aria-hidden />
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
        aria-hidden
      />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Activity className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight">LactFlow</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard"
            className="hidden text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline"
          >
            Dashboard
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-6 pb-24 pt-12 sm:pt-20">
        <section className="flex flex-col items-center text-center">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            Sistema ao vivo · v0.1
          </span>
          <h1 className="max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
            Gestão de embalagem em tempo real para
            <span className="bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent"> laticínios</span>.
          </h1>
          <p className="mt-5 max-w-xl text-balance text-muted-foreground sm:text-lg">
            Registre a produção do chão de fábrica em segundos e gere relatórios diários,
            semanais, mensais e anuais em PDF.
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
              href="/dashboard"
              className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "h-12 px-5 text-sm font-semibold"
              )}
            >
              Ver dashboard
            </Link>
          </div>
        </section>

        <section className="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FeatureCard
            icon={<Factory className="h-4 w-4" />}
            title="Chão de fábrica"
            description="UI mobile-first, botões grandes, funciona com WiFi ruim."
          />
          <FeatureCard
            icon={<ClipboardList className="h-4 w-4" />}
            title="9 produtos prontos"
            description="Mussarela, meia cura, palito, nozinho, provolone e mais."
          />
          <FeatureCard
            icon={<FileText className="h-4 w-4" />}
            title="Relatórios PDF"
            description="Diário, semanal, mensal e anual — em poucos toques."
          />
          <FeatureCard
            icon={<Users className="h-4 w-4" />}
            title="Multi-operador"
            description="Cada lançamento rastreado por operador e turno."
          />
        </section>

        <section className="mt-12 rounded-2xl border border-border bg-card/60 p-6 backdrop-blur sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">Conectado ao Supabase</p>
                <p className="text-xs text-muted-foreground">
                  Schema sincronizado, banco operacional, métricas atualizam em tempo real.
                </p>
              </div>
            </div>
            <Link
              href="/dashboard"
              className={cn(buttonVariants({ variant: "outline" }), "h-10 gap-1.5 text-sm")}
            >
              Abrir dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-border/60 py-6 text-center text-xs text-muted-foreground">
        LactFlow • feito para o chão de fábrica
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
    <div className="rounded-xl border border-border bg-card/60 p-5 backdrop-blur transition-colors hover:border-border/80 hover:bg-card">
      <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
        {icon}
      </div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
    </div>
  );
}
