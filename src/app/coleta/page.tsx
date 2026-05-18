import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, LayoutDashboard, Milk } from "lucide-react";
import { db } from "@/lib/db";
import { requireOperator } from "@/lib/auth/operator";
import { canRegisterColeta } from "@/lib/auth/permissions";
import { ColetaScreen } from "./_components/coleta-screen";
import { SyncStatus } from "@/components/sync-status";

export const dynamic = "force-dynamic";

export default async function ColetaPage() {
  const session = await requireOperator();
  if (!canRegisterColeta(session.role)) redirect("/dashboard");

  const linhas = await db.linha.findMany({
    where: { ativa: true },
    orderBy: { nome: "asc" },
    select: { id: true, nome: true, motorista: true },
  });

  return (
    <main className="min-h-screen bg-muted/30 pb-16">
      <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Início</span>
          </Link>
          <div className="flex flex-col text-center leading-none">
            <span className="inline-flex items-center justify-center gap-1 text-[10px] uppercase tracking-widest text-muted-foreground">
              <span className="font-semibold text-foreground">LactFlow</span>
              <span className="font-light text-emerald-500">Pulse</span>
            </span>
            <span className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-bold sm:text-base">
              <Milk className="h-4 w-4" />
              Coleta de leite
            </span>
          </div>
          <Link
            href="/dashboard/coleta"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <LayoutDashboard className="h-4 w-4" />
            <span className="hidden sm:inline">Painel</span>
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-3xl space-y-4 px-4 py-5 sm:px-6 sm:py-8">
        <div className="flex items-center justify-between rounded-xl border border-border bg-card/60 px-4 py-2.5">
          <span className="text-xs uppercase tracking-widest text-muted-foreground">Status</span>
          <SyncStatus />
        </div>
        <ColetaScreen linhas={linhas} operatorName={session.name} />
      </div>
    </main>
  );
}
