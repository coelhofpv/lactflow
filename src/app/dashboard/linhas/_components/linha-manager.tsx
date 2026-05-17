"use client";

import { useState, useTransition } from "react";
import { Loader2, Pencil, Plus, Power, PowerOff, Route, User } from "lucide-react";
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
import { fmtInt } from "@/lib/format";
import { toggleLinhaAction, upsertLinhaAction } from "../actions";

export type LinhaRow = {
  id: string;
  nome: string;
  motorista: string | null;
  ativa: boolean;
  produtoresCount: number;
  coletasCount: number;
};

type Props = { linhas: LinhaRow[]; canManage: boolean };
type Mode = { kind: "new" } | { kind: "edit"; linha: LinhaRow } | null;

export function LinhasManager({ linhas, canManage }: Props) {
  const [mode, setMode] = useState<Mode>(null);

  return (
    <>
      <div className="flex items-end justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
          Linhas cadastradas
        </h2>
        {canManage && (
          <Button size="sm" className="h-9 gap-1.5" onClick={() => setMode({ kind: "new" })}>
            <Plus className="h-4 w-4" />
            Nova linha
          </Button>
        )}
      </div>

      {linhas.length === 0 ? (
        <Empty />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {linhas.map((l) => (
            <LinhaCard key={l.id} linha={l} canManage={canManage} onEdit={() => setMode({ kind: "edit", linha: l })} />
          ))}
        </div>
      )}

      {mode?.kind === "new" && <LinhaDialog onClose={() => setMode(null)} />}
      {mode?.kind === "edit" && <LinhaDialog linha={mode.linha} onClose={() => setMode(null)} />}
    </>
  );
}

function LinhaCard({
  linha,
  canManage,
  onEdit,
}: {
  linha: LinhaRow;
  canManage: boolean;
  onEdit: () => void;
}) {
  const [pending, start] = useTransition();
  const handleToggle = () => {
    if (!confirm(`${linha.ativa ? "Desativar" : "Reativar"} a linha "${linha.nome}"?`)) return;
    start(async () => {
      const res = await toggleLinhaAction(linha.id, !linha.ativa);
      if (res.ok) toast.success(`Linha ${linha.ativa ? "desativada" : "reativada"}`);
      else toast.error(res.error);
    });
  };

  return (
    <article
      className={cn(
        "flex flex-col gap-3 rounded-xl border p-4 transition-colors",
        linha.ativa ? "border-border bg-card" : "border-border/60 bg-card/60 text-muted-foreground"
      )}
    >
      <header className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-md",
              linha.ativa ? "bg-emerald-500/10 text-emerald-500" : "bg-muted"
            )}
          >
            <Route className="h-4 w-4" />
          </div>
          <div>
            <h3 className={cn("text-sm font-semibold", !linha.ativa && "line-through")}>{linha.nome}</h3>
            <p className="text-[11px] text-muted-foreground">
              {linha.ativa ? "Ativa" : "Inativa"}
            </p>
          </div>
        </div>
        {canManage && (
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Editar" onClick={onEdit}>
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              aria-label={linha.ativa ? "Desativar" : "Reativar"}
              onClick={handleToggle}
              disabled={pending}
            >
              {pending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : linha.ativa ? (
                <PowerOff className="h-3.5 w-3.5 text-rose-500" />
              ) : (
                <Power className="h-3.5 w-3.5 text-emerald-500" />
              )}
            </Button>
          </div>
        )}
      </header>

      <div className="flex items-center gap-1.5 text-xs">
        <User className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="truncate">{linha.motorista ?? "Sem motorista"}</span>
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-xs tabular">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Produtores</div>
          <div className="font-semibold text-foreground">{fmtInt(linha.produtoresCount)}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Coletas (total)</div>
          <div className="font-semibold text-foreground">{fmtInt(linha.coletasCount)}</div>
        </div>
      </div>
    </article>
  );
}

function LinhaDialog({ linha, onClose }: { linha?: LinhaRow; onClose: () => void }) {
  const editing = !!linha;
  const [nome, setNome] = useState(linha?.nome ?? "");
  const [motorista, setMotorista] = useState(linha?.motorista ?? "");
  const [pending, start] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return toast.error("Informe o nome");
    start(async () => {
      const res = await upsertLinhaAction({
        id: linha?.id,
        nome: nome.trim(),
        motorista: motorista.trim() || null,
      });
      if (res.ok) {
        toast.success(editing ? "Linha atualizada" : "Linha criada");
        onClose();
      } else toast.error(res.error);
    });
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {editing ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editing ? "Editar linha" : "Nova linha"}
          </DialogTitle>
          <DialogDescription>
            Linhas agrupam produtores que são coletados pelo mesmo motorista.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label htmlFor="ln-nome" className="mb-1.5 block text-xs">Nome</Label>
            <Input
              id="ln-nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Linha Cezinha"
              maxLength={60}
              className="h-11"
              autoFocus
              disabled={pending}
            />
          </div>
          <div>
            <Label htmlFor="ln-mot" className="mb-1.5 block text-xs">Motorista</Label>
            <Input
              id="ln-mot"
              value={motorista}
              onChange={(e) => setMotorista(e.target.value)}
              placeholder="Nome do motorista (opcional)"
              maxLength={60}
              className="h-11"
              disabled={pending}
            />
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="ghost" onClick={onClose} disabled={pending}>
              Cancelar
            </Button>
            <Button type="submit" disabled={pending} className="gap-1.5">
              {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Salvar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Empty() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card/40 py-12 text-center">
      <Route className="mb-2 h-6 w-6 text-muted-foreground" />
      <p className="font-semibold">Nenhuma linha cadastrada</p>
      <p className="mt-1 text-sm text-muted-foreground">Crie a primeira linha para começar a coletar.</p>
    </div>
  );
}
