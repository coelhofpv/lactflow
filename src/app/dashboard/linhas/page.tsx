import { redirect } from "next/navigation";
import { Route } from "lucide-react";
import { db } from "@/lib/db";
import { requireOperator } from "@/lib/auth/operator";
import { canViewColetaDashboard, canManageColetaCatalog } from "@/lib/auth/permissions";
import { LinhasManager, type LinhaRow } from "./_components/linha-manager";

export const dynamic = "force-dynamic";

export default async function LinhasPage() {
  const session = await requireOperator();
  if (!canViewColetaDashboard(session.role)) redirect("/dashboard");

  const linhas = await db.linha.findMany({
    orderBy: [{ ativa: "desc" }, { nome: "asc" }],
    include: {
      _count: { select: { produtores: true, coletas: true } },
    },
  });

  const rows: LinhaRow[] = linhas.map((l) => ({
    id: l.id,
    nome: l.nome,
    motorista: l.motorista,
    ativa: l.ativa,
    produtoresCount: l._count.produtores,
    coletasCount: l._count.coletas,
  }));

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 p-4 sm:space-y-6 sm:p-6 lg:p-8">
      <header>
        <div className="mb-1 flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
          <Route className="h-3 w-3" />
          <span>Linhas de coleta</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {rows.length} {rows.length === 1 ? "linha cadastrada" : "linhas cadastradas"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Cada linha agrupa produtores coletados pelo mesmo motorista.
        </p>
      </header>

      <LinhasManager linhas={rows} canManage={canManageColetaCatalog(session.role)} />
    </div>
  );
}
