import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ReportCard } from "./_components/report-card";

export const dynamic = "force-dynamic";

export default function ReportsPage() {
  const now = new Date();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header>
        <div className="mb-1 flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span>Relatórios</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Exportar produção</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Gere relatórios de embalagem em PDF ou Excel. Período de referência: <span className="text-foreground">hoje · {format(now, "dd/MM/yyyy", { locale: ptBR })}</span>.
        </p>
      </header>

      <div className="grid gap-4 sm:gap-5 md:grid-cols-2 xl:grid-cols-4">
        <ReportCard
          period="daily"
          title="Diário"
          description="Hoje"
          hint={format(now, "EEEE, dd 'de' MMMM", { locale: ptBR })}
          accent="from-emerald-500 to-emerald-700"
          delay={0}
        />
        <ReportCard
          period="weekly"
          title="Semanal"
          description="Esta semana"
          hint="Segunda a domingo"
          accent="from-sky-500 to-sky-700"
          delay={0.05}
        />
        <ReportCard
          period="monthly"
          title="Mensal"
          description={format(now, "MMMM", { locale: ptBR })}
          hint={`Mês cheio · ${format(now, "yyyy", { locale: ptBR })}`}
          accent="from-violet-500 to-violet-700"
          delay={0.1}
        />
        <ReportCard
          period="annual"
          title="Anual"
          description={format(now, "yyyy", { locale: ptBR })}
          hint="Janeiro a dezembro"
          accent="from-amber-500 to-orange-600"
          delay={0.15}
        />
      </div>

      <div className="rounded-xl border border-border bg-card p-5 text-sm">
        <h2 className="mb-2 font-semibold">Conteúdo dos relatórios</h2>
        <ul className="grid gap-2 text-muted-foreground sm:grid-cols-2">
          <li className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            <span><strong className="text-foreground">Resumo</strong> · lançamentos, peças, peso total e operadores ativos</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            <span><strong className="text-foreground">Por produto</strong> · contagem, peças, peso e pacotes 200/350/500g</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            <span><strong className="text-foreground">Por operador</strong> · ranking de produtividade</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            <span><strong className="text-foreground">Série temporal</strong> · por dia (semanal/mensal) ou por mês (anual)</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
