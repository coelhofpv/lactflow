import { Boxes, ShieldCheck, Users, Wifi } from "lucide-react";
import { db } from "@/lib/db";
import { requireOperator } from "@/lib/auth/operator";
import { canManageOperators, canViewOperators } from "@/lib/auth/permissions";
import { redirect } from "next/navigation";
import type { Role } from "@/lib/auth/session-core";
import { FilterBar } from "./_components/filter-bar";
import { OperatorsManager, type OperatorRow } from "./_components/operators-manager";

export const dynamic = "force-dynamic";

const ONLINE_WINDOW_MS = 5 * 60 * 1000;

export default async function OperadoresPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; role?: string; inactive?: string }>;
}) {
  const session = await requireOperator();
  if (!canViewOperators(session.role)) redirect("/dashboard");

  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const roleFilter = params.role && ["ADMIN", "SUPERVISOR", "OPERATOR", "VIEWER"].includes(params.role)
    ? (params.role as Role)
    : undefined;
  const includeInactive = params.inactive === "1";

  const whereClause = {
    ...(q ? { name: { contains: q, mode: "insensitive" as const } } : {}),
    ...(roleFilter ? { role: roleFilter } : {}),
    ...(includeInactive ? {} : { active: true }),
  };

  const [opsRaw, totals] = await Promise.all([
    db.operator.findMany({
      where: whereClause,
      orderBy: [{ active: "desc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        role: true,
        active: true,
        lastSeenAt: true,
        createdAt: true,
        deactivatedAt: true,
        _count: { select: { entries: true } },
      },
    }),
    db.operator.groupBy({
      by: ["role", "active"],
      _count: true,
    }),
  ]);

  const since = new Date(Date.now() - ONLINE_WINDOW_MS);
  const onlineCount = await db.operator.count({
    where: { active: true, lastSeenAt: { gte: since } },
  });

  const total = totals.reduce((s, r) => s + r._count, 0);
  const activeCount = totals.filter((r) => r.active).reduce((s, r) => s + r._count, 0);
  const adminCount = totals
    .filter((r) => r.role === "ADMIN" && r.active)
    .reduce((s, r) => s + r._count, 0);

  const operators: OperatorRow[] = opsRaw.map((o) => ({
    id: o.id,
    name: o.name,
    role: o.role as Role,
    active: o.active,
    lastSeenAt: o.lastSeenAt,
    createdAt: o.createdAt,
    deactivatedAt: o.deactivatedAt,
    entriesCount: o._count.entries,
  }));

  const canManage = canManageOperators(session.role);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 p-4 sm:space-y-6 sm:p-6 lg:p-8">
      <header>
        <div className="mb-1 flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span>Operadores</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Gestão de operadores
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {canManage
            ? "Crie operadores, redefina PINs e gerencie acessos do chão de fábrica."
            : "Você tem acesso somente leitura como Supervisor."}
        </p>
      </header>

      {/* Cards de resumo */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <SummaryCard icon={<Users className="h-4 w-4" />} label="Cadastrados" value={total} tone="primary" />
        <SummaryCard icon={<Boxes className="h-4 w-4" />} label="Ativos" value={activeCount} tone="sky" />
        <SummaryCard
          icon={<Wifi className="h-4 w-4" />}
          label="Online agora"
          value={onlineCount}
          hint="últimos 5 min"
          tone="emerald"
        />
        <SummaryCard icon={<ShieldCheck className="h-4 w-4" />} label="Admins ativos" value={adminCount} tone="violet" />
      </div>

      <FilterBar />
      <OperatorsManager operators={operators} currentOperatorId={session.operatorId} canManage={canManage} />

      <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-xs text-muted-foreground">
        <strong className="text-foreground">Segurança:</strong> PINs são armazenados em hash bcrypt
        e não podem ser recuperados. Desativar um operador revoga todas as sessões ativas dele.
      </div>
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  hint?: string;
  tone: "primary" | "sky" | "emerald" | "violet";
}) {
  const TONE = {
    primary: "text-primary bg-primary/10",
    sky: "text-sky-500 bg-sky-500/10",
    emerald: "text-emerald-500 bg-emerald-500/10",
    violet: "text-violet-500 bg-violet-500/10",
  }[tone];
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center gap-2">
        <span className={`flex h-7 w-7 items-center justify-center rounded-md ${TONE}`}>
          {icon}
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
          {label}
        </span>
      </div>
      <div className="mt-3 text-3xl font-bold tabular tracking-tight">{value}</div>
      {hint && <div className="text-[11px] text-muted-foreground">{hint}</div>}
    </div>
  );
}
