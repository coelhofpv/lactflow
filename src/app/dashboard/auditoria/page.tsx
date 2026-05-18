import { redirect } from "next/navigation";
import {
  LogIn,
  LogOut,
  AlertTriangle,
  Plus as PlusIcon,
  Trash2,
  UserPlus,
  Pencil,
  KeyRound,
  Power,
  PowerOff,
  ShieldOff,
  Timer,
  Route,
  Milk,
  Droplets,
  Boxes,
  ArrowUpDown,
} from "lucide-react";
import type { AuditType } from "@prisma/client";
import { db } from "@/lib/db";
import { requireOperator } from "@/lib/auth/operator";
import { canViewAudit } from "@/lib/auth/permissions";
import { fmtRelative } from "@/lib/format";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 50;

const TYPE_CONFIG: Record<AuditType, {
  label: string;
  icon: React.ReactNode;
  tone: string;
}> = {
  LOGIN: {
    label: "Login",
    icon: <LogIn className="h-3.5 w-3.5" />,
    tone: "text-emerald-500 bg-emerald-500/10",
  },
  LOGOUT: {
    label: "Logout",
    icon: <LogOut className="h-3.5 w-3.5" />,
    tone: "text-muted-foreground bg-muted",
  },
  LOGIN_FAILED: {
    label: "Login falhou",
    icon: <AlertTriangle className="h-3.5 w-3.5" />,
    tone: "text-rose-500 bg-rose-500/10",
  },
  LOGIN_RATE_LIMITED: {
    label: "Login bloqueado (rate limit)",
    icon: <Timer className="h-3.5 w-3.5" />,
    tone: "text-rose-600 bg-rose-500/15",
  },
  ENTRY_CREATED: {
    label: "Lançamento",
    icon: <PlusIcon className="h-3.5 w-3.5" />,
    tone: "text-sky-500 bg-sky-500/10",
  },
  ENTRY_DELETED: {
    label: "Lançamento removido",
    icon: <Trash2 className="h-3.5 w-3.5" />,
    tone: "text-amber-500 bg-amber-500/10",
  },
  OPERATOR_CREATED: {
    label: "Operador criado",
    icon: <UserPlus className="h-3.5 w-3.5" />,
    tone: "text-violet-500 bg-violet-500/10",
  },
  OPERATOR_UPDATED: {
    label: "Operador editado",
    icon: <Pencil className="h-3.5 w-3.5" />,
    tone: "text-violet-500 bg-violet-500/10",
  },
  OPERATOR_DEACTIVATED: {
    label: "Operador desativado",
    icon: <PowerOff className="h-3.5 w-3.5" />,
    tone: "text-rose-500 bg-rose-500/10",
  },
  OPERATOR_REACTIVATED: {
    label: "Operador reativado",
    icon: <Power className="h-3.5 w-3.5" />,
    tone: "text-emerald-500 bg-emerald-500/10",
  },
  OPERATOR_PIN_RESET: {
    label: "PIN redefinido",
    icon: <KeyRound className="h-3.5 w-3.5" />,
    tone: "text-amber-500 bg-amber-500/10",
  },
  OPERATOR_SESSIONS_REVOKED: {
    label: "Sessões revogadas",
    icon: <ShieldOff className="h-3.5 w-3.5" />,
    tone: "text-amber-500 bg-amber-500/10",
  },
  LINHA_CREATED: {
    label: "Linha criada",
    icon: <Route className="h-3.5 w-3.5" />,
    tone: "text-emerald-500 bg-emerald-500/10",
  },
  LINHA_UPDATED: {
    label: "Linha editada",
    icon: <Pencil className="h-3.5 w-3.5" />,
    tone: "text-emerald-500 bg-emerald-500/10",
  },
  PRODUTOR_CREATED: {
    label: "Produtor criado",
    icon: <UserPlus className="h-3.5 w-3.5" />,
    tone: "text-sky-500 bg-sky-500/10",
  },
  PRODUTOR_UPDATED: {
    label: "Produtor editado",
    icon: <Pencil className="h-3.5 w-3.5" />,
    tone: "text-sky-500 bg-sky-500/10",
  },
  COLETA_UPSERTED: {
    label: "Coleta",
    icon: <Droplets className="h-3.5 w-3.5" />,
    tone: "text-emerald-500 bg-emerald-500/10",
  },
  COLETA_DELETED: {
    label: "Coleta removida",
    icon: <Milk className="h-3.5 w-3.5" />,
    tone: "text-amber-500 bg-amber-500/10",
  },
  ESTOQUE_UPSERTED: {
    label: "Estoque · item salvo",
    icon: <Boxes className="h-3.5 w-3.5" />,
    tone: "text-emerald-500 bg-emerald-500/10",
  },
  ESTOQUE_ADJUSTED: {
    label: "Estoque · ajuste",
    icon: <ArrowUpDown className="h-3.5 w-3.5" />,
    tone: "text-sky-500 bg-sky-500/10",
  },
};

export default async function AuditoriaPage() {
  const session = await requireOperator();
  if (!canViewAudit(session.role)) redirect("/dashboard");

  const events = await db.auditEvent.findMany({
    orderBy: { createdAt: "desc" },
    take: PAGE_SIZE,
  });

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header>
        <div className="mb-1 flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span>Auditoria</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Log de eventos
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Últimos {PAGE_SIZE} eventos · cada login, lançamento e exclusão fica registrado.
        </p>
      </header>

      {events.length === 0 ? (
        <div className="flex h-40 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card/40 text-center">
          <p className="font-semibold">Nenhum evento registrado ainda</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Eventos aparecem aqui assim que operadores logarem ou registrarem produção.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <ul className="divide-y divide-border">
            {events.map((e) => {
              const cfg = TYPE_CONFIG[e.type];
              return (
                <li key={e.id} className="flex items-start gap-3 p-3 sm:gap-4 sm:p-4">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${cfg.tone}`}
                    aria-hidden
                  >
                    {cfg.icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="text-sm font-semibold">{cfg.label}</span>
                      {e.actor && (
                        <span className="text-xs text-muted-foreground">por {e.actor}</span>
                      )}
                      {e.ip && (
                        <span className="text-[10px] tabular text-muted-foreground/70">
                          · IP {e.ip}
                        </span>
                      )}
                    </div>
                    {e.payload != null && (
                      <PayloadLine payload={e.payload} />
                    )}
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-[11px] tabular text-muted-foreground">
                      {fmtRelative(e.createdAt)}
                    </div>
                    <div className="text-[10px] tabular text-muted-foreground/60">
                      {format(e.createdAt, "dd/MM HH:mm:ss", { locale: ptBR })}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

function PayloadLine({ payload }: { payload: unknown }) {
  if (payload === null || typeof payload !== "object") return null;
  const p = payload as Record<string, unknown>;
  const parts: string[] = [];

  if (typeof p.product === "string") parts.push(`produto: ${p.product}`);
  if (typeof p.quantity === "number" && p.quantity) parts.push(`qtd: ${p.quantity}`);
  if (typeof p.weightKg === "number" && p.weightKg) parts.push(`peso: ${p.weightKg.toFixed(3)}kg`);
  if (typeof p.packageSize === "number" && p.packageSize) parts.push(`pacote: ${p.packageSize}g`);

  if (parts.length === 0) return null;

  return (
    <div className="mt-1 truncate text-xs tabular text-muted-foreground">
      {parts.join(" · ")}
    </div>
  );
}
