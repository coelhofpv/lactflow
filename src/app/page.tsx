import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Factory, ClipboardList, FileText, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export default function HomePage() {
  return (
    <main className="container mx-auto max-w-5xl px-6 py-16">
      <header className="mb-12 flex flex-col items-center text-center">
        <span className="mb-3 inline-flex items-center gap-2 rounded-full border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-emerald-500" /> MVP em desenvolvimento
        </span>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">LactFlow</h1>
        <p className="mt-3 max-w-xl text-balance text-muted-foreground">
          Gestão de embalagem para laticínios. Registre a produção do chão de fábrica e gere relatórios
          diários, semanais, mensais e anuais em PDF.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/embalagem" className={cn(buttonVariants({ size: "lg" }))}>
            Iniciar embalagem
          </Link>
          <Link
            href="/dashboard"
            className={cn(buttonVariants({ size: "lg", variant: "outline" }))}
          >
            Ver dashboard
          </Link>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <FeatureCard
          icon={<Factory className="h-5 w-5" />}
          title="Chão de fábrica"
          description="UI mobile-first, botões grandes, funciona offline."
        />
        <FeatureCard
          icon={<ClipboardList className="h-5 w-5" />}
          title="9 produtos prontos"
          description="Mussarela, meia cura, palito, nozinho, provolone e mais."
        />
        <FeatureCard
          icon={<FileText className="h-5 w-5" />}
          title="Relatórios PDF"
          description="Diário, semanal, mensal e anual — automáticos."
        />
        <FeatureCard
          icon={<Users className="h-5 w-5" />}
          title="Multi-operador"
          description="Login por PIN. Cada lançamento rastreado por operador."
        />
      </section>

      <footer className="mt-16 text-center text-xs text-muted-foreground">
        LactFlow • feito para o chão de fábrica
      </footer>
    </main>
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
    <Card>
      <CardHeader className="pb-2">
        <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
          {icon}
        </div>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription>{description}</CardDescription>
      </CardContent>
    </Card>
  );
}
