import { ShieldCheck, Eye, User } from "lucide-react";
import { db } from "@/lib/db";
import { NewOperatorForm } from "./_components/new-operator-form";

export const dynamic = "force-dynamic";

export default async function OperadoresPage() {
  const ops = await db.operator.findMany({
    orderBy: [{ active: "desc" }, { name: "asc" }],
    select: {
      id: true, name: true, role: true, active: true, createdAt: true,
      _count: { select: { entries: true } },
    },
  });

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header>
        <div className="mb-1 flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span>Operadores</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {ops.length} {ops.length === 1 ? "operador cadastrado" : "operadores cadastrados"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Cada operador faz login na tela /login usando o PIN de 4 dígitos.
        </p>
      </header>

      <NewOperatorForm />

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="border-b border-border px-5 py-3 text-sm font-semibold">
          Operadores
        </div>
        <ul className="divide-y divide-border">
          {ops.map((op) => (
            <li key={op.id} className="flex items-center gap-3 p-4 sm:gap-4 sm:p-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-base font-semibold">
                {op.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate font-semibold">{op.name}</span>
                  <RoleBadge role={op.role} />
                  {!op.active && (
                    <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium uppercase text-muted-foreground">
                      inativo
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-xs text-muted-foreground tabular">
                  {op._count.entries} lançamentos · cadastrado em{" "}
                  {new Intl.DateTimeFormat("pt-BR").format(op.createdAt)}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-xs text-muted-foreground">
        <strong className="text-foreground">Importante:</strong> o PIN é armazenado em hash bcrypt e não pode ser recuperado. Se esquecer, crie um novo operador.
      </div>
    </div>
  );
}

function RoleBadge({ role }: { role: "ADMIN" | "OPERATOR" | "VIEWER" }) {
  if (role === "ADMIN")
    return (
      <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-500">
        <ShieldCheck className="h-2.5 w-2.5" /> Admin
      </span>
    );
  if (role === "VIEWER")
    return (
      <span className="inline-flex items-center gap-1 rounded bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sky-500">
        <Eye className="h-2.5 w-2.5" /> Viewer
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
      <User className="h-2.5 w-2.5" /> Operador
    </span>
  );
}
