import { redirect } from "next/navigation";
import { Boxes } from "lucide-react";
import { db } from "@/lib/db";
import { requireOperator } from "@/lib/auth/operator";
import { canManageEstoque, canViewEstoque } from "@/lib/auth/permissions";
import { EstoqueManager, type EstoqueItem } from "./_components/estoque-manager";

export const dynamic = "force-dynamic";

export default async function EstoquePage() {
  const session = await requireOperator();
  if (!canViewEstoque(session.role)) redirect("/dashboard");

  const raw = await db.itemEstoque.findMany({
    orderBy: [{ ativo: "desc" }, { categoria: "asc" }, { nome: "asc" }],
  });

  const items: EstoqueItem[] = raw.map((i) => ({
    id: i.id,
    nome: i.nome,
    categoria: i.categoria,
    unidade: i.unidade,
    quantidade: Number(i.quantidade),
    estoqueMinimo: Number(i.estoqueMinimo),
    observacoes: i.observacoes,
    ativo: i.ativo,
  }));

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 p-4 sm:space-y-6 sm:p-6 lg:p-8">
      <header>
        <div className="mb-1 flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
          <Boxes className="h-3 w-3" />
          <span>Estoque</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {items.length} {items.length === 1 ? "item" : "itens"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Almoxarifado · ingredientes · limpeza. Ajuste rápido com +/−.
        </p>
      </header>

      <EstoqueManager items={items} canManage={canManageEstoque(session.role)} />
    </div>
  );
}
