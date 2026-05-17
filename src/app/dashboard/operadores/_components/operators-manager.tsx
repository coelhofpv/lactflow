"use client";

import { useState, useTransition } from "react";
import {
  KeyRound,
  Loader2,
  MoreVertical,
  Pencil,
  Power,
  PowerOff,
  Shield,
  ShieldCheck,
  Trash2,
  User,
  UserPlus,
  XCircle,
  Copy,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { fmtRelative } from "@/lib/format";
import type { Role } from "@/lib/auth/session-core";
import { ROLE_LABEL } from "@/lib/auth/permissions";
import {
  createOperatorAction,
  updateOperatorAction,
  deactivateOperatorAction,
  reactivateOperatorAction,
  resetOperatorPinAction,
  revokeOperatorSessionsAction,
} from "../actions";

export type OperatorRow = {
  id: string;
  name: string;
  role: Role;
  active: boolean;
  lastSeenAt: Date | string | null;
  createdAt: Date | string;
  deactivatedAt: Date | string | null;
  entriesCount: number;
};

type Props = {
  operators: OperatorRow[];
  currentOperatorId: string;
  canManage: boolean;
};

type DialogMode =
  | { kind: "new" }
  | { kind: "edit"; op: OperatorRow }
  | { kind: "pin"; op: OperatorRow; pin?: string }
  | { kind: "deactivate"; op: OperatorRow }
  | { kind: "revoke"; op: OperatorRow }
  | null;

const ONLINE_WINDOW_MS = 5 * 60 * 1000;

export function OperatorsManager({ operators, currentOperatorId, canManage }: Props) {
  const [mode, setMode] = useState<DialogMode>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);

  return (
    <>
      <div className="flex items-end justify-between gap-3">
        <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground sm:text-base">
          Lista de operadores
        </h2>
        {canManage && (
          <Button size="sm" className="h-9 gap-1.5" onClick={() => setMode({ kind: "new" })}>
            <UserPlus className="h-4 w-4" />
            Novo
          </Button>
        )}
      </div>

      {operators.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <ul className="divide-y divide-border">
            {operators.map((op) => (
              <OperatorRow
                key={op.id}
                op={op}
                isMe={op.id === currentOperatorId}
                canManage={canManage}
                menuOpen={menuFor === op.id}
                onToggleMenu={() => setMenuFor((cur) => (cur === op.id ? null : op.id))}
                onAction={(kind) => {
                  setMenuFor(null);
                  if (kind === "edit") setMode({ kind: "edit", op });
                  if (kind === "pin") setMode({ kind: "pin", op });
                  if (kind === "deactivate") setMode({ kind: "deactivate", op });
                  if (kind === "reactivate") quickReactivate(op);
                  if (kind === "revoke") setMode({ kind: "revoke", op });
                }}
              />
            ))}
          </ul>
        </div>
      )}

      {/* Dialogs */}
      {mode?.kind === "new" && (
        <NewOperatorDialog onClose={() => setMode(null)} />
      )}
      {mode?.kind === "edit" && (
        <EditOperatorDialog op={mode.op} isMe={mode.op.id === currentOperatorId} onClose={() => setMode(null)} />
      )}
      {mode?.kind === "pin" && (
        <ResetPinDialog op={mode.op} onClose={() => setMode(null)} />
      )}
      {mode?.kind === "deactivate" && (
        <DeactivateDialog op={mode.op} onClose={() => setMode(null)} />
      )}
      {mode?.kind === "revoke" && (
        <RevokeSessionsDialog op={mode.op} onClose={() => setMode(null)} />
      )}
    </>
  );
}

// ─── Linha ──────────────────────────────────────────────────────────────────

function OperatorRow({
  op,
  isMe,
  canManage,
  menuOpen,
  onToggleMenu,
  onAction,
}: {
  op: OperatorRow;
  isMe: boolean;
  canManage: boolean;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onAction: (kind: "edit" | "pin" | "deactivate" | "reactivate" | "revoke") => void;
}) {
  const initial = op.name.charAt(0).toUpperCase();
  const status = computeStatus(op);

  return (
    <li className="relative p-3 sm:p-4">
      <div className="flex items-center gap-3 sm:gap-4">
        <div className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-base font-semibold",
          op.active ? "bg-secondary" : "bg-muted text-muted-foreground"
        )}>
          {initial}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn("truncate font-semibold", !op.active && "text-muted-foreground")}>
              {op.name}
            </span>
            {isMe && (
              <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-primary">
                você
              </span>
            )}
            <RoleBadge role={op.role} />
            <StatusBadge status={status} />
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0 text-xs text-muted-foreground tabular">
            <span>{op.entriesCount} lançamentos</span>
            {op.lastSeenAt && <span>último acesso {fmtRelative(op.lastSeenAt)}</span>}
            {!op.active && op.deactivatedAt && (
              <span className="text-rose-500">desativado {fmtRelative(op.deactivatedAt)}</span>
            )}
          </div>
        </div>

        {canManage && (
          <div className="relative shrink-0">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Ações"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={onToggleMenu}
              className="h-9 w-9"
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
            {menuOpen && (
              <ActionMenu op={op} isMe={isMe} onAction={onAction} onClose={onToggleMenu} />
            )}
          </div>
        )}
      </div>
    </li>
  );
}

function ActionMenu({
  op,
  isMe,
  onAction,
  onClose,
}: {
  op: OperatorRow;
  isMe: boolean;
  onAction: (kind: "edit" | "pin" | "deactivate" | "reactivate" | "revoke") => void;
  onClose: () => void;
}) {
  return (
    <>
      {/* overlay para fechar ao clicar fora */}
      <button
        type="button"
        aria-hidden
        onClick={onClose}
        className="fixed inset-0 z-30 cursor-default"
      />
      <div
        role="menu"
        className="absolute right-0 top-full z-40 mt-1 w-52 overflow-hidden rounded-lg border border-border bg-popover shadow-xl"
      >
        <MenuItem onClick={() => onAction("edit")} icon={<Pencil className="h-3.5 w-3.5" />}>
          Editar nome / role
        </MenuItem>
        {op.active && (
          <MenuItem onClick={() => onAction("pin")} icon={<KeyRound className="h-3.5 w-3.5" />}>
            Redefinir PIN
          </MenuItem>
        )}
        {op.active && (
          <MenuItem onClick={() => onAction("revoke")} icon={<XCircle className="h-3.5 w-3.5" />}>
            Forçar logout (revogar sessões)
          </MenuItem>
        )}
        <div className="my-1 border-t border-border" />
        {op.active ? (
          <MenuItem
            onClick={() => onAction("deactivate")}
            icon={<PowerOff className="h-3.5 w-3.5" />}
            disabled={isMe}
            danger
          >
            Desativar operador
          </MenuItem>
        ) : (
          <MenuItem onClick={() => onAction("reactivate")} icon={<Power className="h-3.5 w-3.5" />}>
            Reativar operador
          </MenuItem>
        )}
      </div>
    </>
  );
}

function MenuItem({
  children,
  icon,
  onClick,
  disabled,
  danger,
}: {
  children: React.ReactNode;
  icon: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors",
        disabled
          ? "cursor-not-allowed text-muted-foreground/50"
          : danger
          ? "text-rose-500 hover:bg-rose-500/10"
          : "text-foreground hover:bg-secondary"
      )}
    >
      {icon}
      <span className="flex-1">{children}</span>
    </button>
  );
}

// ─── Badges ─────────────────────────────────────────────────────────────────

function RoleBadge({ role }: { role: Role }) {
  if (role === "ADMIN") {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-500">
        <ShieldCheck className="h-2.5 w-2.5" /> {ROLE_LABEL.ADMIN}
      </span>
    );
  }
  if (role === "SUPERVISOR") {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-violet-500">
        <Shield className="h-2.5 w-2.5" /> {ROLE_LABEL.SUPERVISOR}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
      <User className="h-2.5 w-2.5" /> {ROLE_LABEL[role]}
    </span>
  );
}

type Status = "online" | "offline" | "inactive";

function StatusBadge({ status }: { status: Status }) {
  if (status === "inactive") {
    return (
      <span className="rounded bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-rose-500">
        inativo
      </span>
    );
  }
  if (status === "online") {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-emerald-500">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
        online
      </span>
    );
  }
  return (
    <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
      offline
    </span>
  );
}

function computeStatus(op: OperatorRow): Status {
  if (!op.active) return "inactive";
  if (!op.lastSeenAt) return "offline";
  const t = new Date(op.lastSeenAt).getTime();
  return Date.now() - t < ONLINE_WINDOW_MS ? "online" : "offline";
}

// ─── Quick actions ──────────────────────────────────────────────────────────

function quickReactivate(op: OperatorRow) {
  if (!confirm(`Reativar "${op.name}"?`)) return;
  reactivateOperatorAction(op.id).then((res) => {
    if (res.ok) toast.success(`${op.name} reativado`);
    else toast.error(res.error);
  });
}

// ─── Dialogs ────────────────────────────────────────────────────────────────

function NewOperatorDialog({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [role, setRole] = useState<"ADMIN" | "SUPERVISOR" | "OPERATOR">("OPERATOR");
  const [pending, start] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Informe o nome");
    if (!/^\d{4}$/.test(pin)) return toast.error("PIN precisa ter 4 dígitos");

    start(async () => {
      const res = await createOperatorAction({ name: name.trim(), pin, role });
      if (res.ok) {
        toast.success(`${name} criado`, { description: `PIN definido: ${pin}` });
        onClose();
      } else {
        toast.error(res.error);
      }
    });
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-4 w-4" />
            Novo operador
          </DialogTitle>
          <DialogDescription>
            O operador faz login com o PIN definido aqui. Guarde-o em local seguro.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="new-name" className="mb-1.5 block text-xs">Nome</Label>
            <Input
              id="new-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="João Silva"
              maxLength={60}
              disabled={pending}
              className="h-11"
              autoFocus
            />
          </div>
          <div className="grid grid-cols-[auto_1fr] gap-3">
            <div>
              <Label htmlFor="new-pin" className="mb-1.5 block text-xs">PIN</Label>
              <Input
                id="new-pin"
                inputMode="numeric"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                placeholder="0000"
                maxLength={4}
                disabled={pending}
                className="h-11 w-28 text-center text-lg tabular-nums tracking-[0.4em]"
              />
            </div>
            <div>
              <Label htmlFor="new-role" className="mb-1.5 block text-xs">Função</Label>
              <select
                id="new-role"
                value={role}
                onChange={(e) => setRole(e.target.value as typeof role)}
                disabled={pending}
                className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="OPERATOR">Operador</option>
                <option value="SUPERVISOR">Supervisor</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="ghost" onClick={onClose} disabled={pending}>
              Cancelar
            </Button>
            <Button type="submit" disabled={pending} className="gap-1.5">
              {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Criar operador
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function EditOperatorDialog({
  op,
  isMe,
  onClose,
}: {
  op: OperatorRow;
  isMe: boolean;
  onClose: () => void;
}) {
  const [name, setName] = useState(op.name);
  const [role, setRole] = useState<"ADMIN" | "SUPERVISOR" | "OPERATOR">(
    (op.role === "VIEWER" ? "OPERATOR" : op.role) as "ADMIN" | "SUPERVISOR" | "OPERATOR"
  );
  const [pending, start] = useTransition();
  const dirty = name.trim() !== op.name || role !== op.role;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dirty) return onClose();
    start(async () => {
      const res = await updateOperatorAction({ id: op.id, name: name.trim(), role });
      if (res.ok) {
        toast.success("Operador atualizado");
        onClose();
      } else {
        toast.error(res.error);
      }
    });
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pencil className="h-4 w-4" />
            Editar operador
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label htmlFor="edit-name" className="mb-1.5 block text-xs">Nome</Label>
            <Input
              id="edit-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
              disabled={pending}
              className="h-11"
              autoFocus
            />
          </div>
          <div>
            <Label htmlFor="edit-role" className="mb-1.5 block text-xs">Função</Label>
            <select
              id="edit-role"
              value={role}
              onChange={(e) => setRole(e.target.value as typeof role)}
              disabled={pending || (isMe && op.role === "ADMIN")}
              className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm disabled:opacity-50"
            >
              <option value="OPERATOR">Operador</option>
              <option value="SUPERVISOR">Supervisor</option>
              <option value="ADMIN">Admin</option>
            </select>
            {isMe && op.role === "ADMIN" && (
              <p className="mt-1 text-[11px] text-muted-foreground">
                Você não pode rebaixar seu próprio perfil ADMIN.
              </p>
            )}
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="ghost" onClick={onClose} disabled={pending}>
              Cancelar
            </Button>
            <Button type="submit" disabled={pending || !dirty} className="gap-1.5">
              {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Salvar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ResetPinDialog({ op, onClose }: { op: OperatorRow; onClose: () => void }) {
  const [pin, setPin] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();

  const generate = () => {
    start(async () => {
      const res = await resetOperatorPinAction(op.id);
      if (res.ok) {
        setPin(res.data.pin);
        toast.success("PIN gerado", {
          description: "Anote ou copie agora — não será mostrado de novo.",
        });
      } else {
        toast.error(res.error);
      }
    });
  };

  const copy = async () => {
    if (!pin) return;
    try {
      await navigator.clipboard.writeText(pin);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Não foi possível copiar");
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyRound className="h-4 w-4" />
            Redefinir PIN de {op.name}
          </DialogTitle>
          <DialogDescription>
            Um novo PIN aleatório de 4 dígitos será gerado. Todas as sessões ativas do operador serão revogadas.
          </DialogDescription>
        </DialogHeader>

        {!pin ? (
          <div className="flex flex-col items-center gap-3 py-5">
            <Button type="button" size="lg" onClick={generate} disabled={pending} className="h-12 gap-2 px-6">
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
              Gerar novo PIN
            </Button>
            <p className="text-xs text-muted-foreground">
              O PIN atual ficará inválido imediatamente.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5 text-center">
              <div className="text-[11px] uppercase tracking-widest text-emerald-500">Novo PIN</div>
              <div className="my-2 select-all font-mono text-5xl font-bold tracking-[0.4em] tabular text-foreground">
                {pin}
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={copy}
                className="h-8 gap-1.5"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copiado" : "Copiar"}
              </Button>
            </div>
            <p className="text-center text-xs text-muted-foreground">
              ⚠️ Este PIN só aparece uma vez. Anote ou copie antes de fechar.
            </p>
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant={pin ? "default" : "ghost"} onClick={onClose}>
            {pin ? "Fechar" : "Cancelar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DeactivateDialog({ op, onClose }: { op: OperatorRow; onClose: () => void }) {
  const [pending, start] = useTransition();
  const submit = () => {
    start(async () => {
      const res = await deactivateOperatorAction(op.id);
      if (res.ok) {
        toast.success(`${op.name} desativado`);
        onClose();
      } else {
        toast.error(res.error);
      }
    });
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-rose-500">
            <Trash2 className="h-4 w-4" />
            Desativar {op.name}
          </DialogTitle>
          <DialogDescription>
            O operador não conseguirá mais fazer login. Os lançamentos
            históricos são preservados. Você pode reativar depois.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={pending}>
            Cancelar
          </Button>
          <Button type="button" variant="destructive" onClick={submit} disabled={pending} className="gap-1.5">
            {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Desativar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RevokeSessionsDialog({ op, onClose }: { op: OperatorRow; onClose: () => void }) {
  const [pending, start] = useTransition();
  const submit = () => {
    start(async () => {
      const res = await revokeOperatorSessionsAction(op.id);
      if (res.ok) {
        toast.success(`Sessões de ${op.name} revogadas`);
        onClose();
      } else {
        toast.error(res.error);
      }
    });
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <XCircle className="h-4 w-4" />
            Revogar sessões de {op.name}
          </DialogTitle>
          <DialogDescription>
            Todas as sessões ativas serão invalidadas. {op.name} precisará entrar novamente
            com o PIN para continuar usando o sistema.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={pending}>
            Cancelar
          </Button>
          <Button type="button" onClick={submit} disabled={pending} className="gap-1.5">
            {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Revogar sessões
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card/40 py-12 text-center">
      <p className="font-semibold">Nenhum operador encontrado</p>
      <p className="mt-1 text-sm text-muted-foreground">
        Ajuste os filtros ou cadastre um novo operador.
      </p>
    </div>
  );
}
