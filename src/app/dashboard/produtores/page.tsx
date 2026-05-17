import { redirect } from "next/navigation";
import { User } from "lucide-react";
import { db } from "@/lib/db";
import { requireOperator } from "@/lib/auth/operator";
import { canManageColetaCatalog, canViewColetaDashboard } from "@/lib/auth/permissions";
import { ProdutoresManager, type ProdutorRow, type LinhaOption } from "./_components/produtor-manager";

export const dynamic = "force-dynamic";

export default async function ProdutoresPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; linha?: string; inactive?: string }>;
}) {
  const session = await requireOperator();
  if (!canViewColetaDashboard(session.role)) redirect("/dashboard");

  const params = await searchParams;
  const q = params.q?.trim();
  const linhaId = params.linha?.trim();
  const includeInactive = params.inactive === "1";

  const where = {
    ...(q ? { nome: { contains: q, mode: "insensitive" as const } } : {}),
    ...(linhaId ? { linhaId } : {}),
    ...(includeInactive ? {} : { ativo: true }),
  };

  const [produtoresRaw, linhas] = await Promise.all([
    db.produtor.findMany({
      where,
      orderBy: [{ ativo: "desc" }, { nome: "asc" }],
      include: {
        linha: { select: { id: true, nome: true } },
        _count: { select: { coletas: true } },
      },
    }),
    db.linha.findMany({
      where: { ativa: true },
      orderBy: { nome: "asc" },
      select: { id: true, nome: true },
    }),
  ]);

  const produtores: ProdutorRow[] = produtoresRaw.map((p) => ({
    id: p.id,
    nome: p.nome,
    observacoes: p.observacoes,
    ativo: p.ativo,
    linhaId: p.linhaId,
    linhaNome: p.linha.nome,
    coletasCount: p._count.coletas,
  }));

  const linhasOptions: LinhaOption[] = linhas;
  const canManage = canManageColetaCatalog(session.role);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 p-4 sm:space-y-6 sm:p-6 lg:p-8">
      <header>
        <div className="mb-1 flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
          <User className="h-3 w-3" />
          <span>Produtores</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {produtores.length} {produtores.length === 1 ? "produtor" : "produtores"}
          {(q || linhaId || includeInactive) && (
            <span className="ml-2 text-base font-normal text-muted-foreground">no filtro</span>
          )}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Cada produtor pertence a uma linha. Use a busca para localizar rapidamente.
        </p>
      </header>

      <ProdutoresManager
        produtores={produtores}
        linhas={linhasOptions}
        canManage={canManage}
      />
    </div>
  );
}
