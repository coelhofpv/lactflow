"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2, Pencil, Plus, Power, PowerOff, Search, User, X } from "lucide-react";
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
import { toggleProdutorAction, upsertProdutorAction } from "../actions";

export type ProdutorRow = {
  id: string;
  nome: string;
  observacoes: string | null;
  ativo: boolean;
  linhaId: string;
  linhaNome: string;
  coletasCount: number;
};

export type LinhaOption = { id: string; nome: string };

type Props = {
  produtores: ProdutorRow[];
  linhas: LinhaOption[];
  canManage: boolean;
};

type Mode = { kind: "new" } | { kind: "edit"; p: ProdutorRow } | null;

export function ProdutoresManager({ produtores, linhas, canManage }: Props) {
  const [mode, setMode] = useState<Mode>(null);

  return (
    <>
      <FilterBar linhas={linhas} canManage={canManage} onNew={() => setMode({ kind: "new" })} />

      {produtores.length === 0 ? (
        <Empty />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <ul className="divide-y divide-border">
            {produtores.map((p) => (
              <ProdutorRow
                key={p.id}
                p={p}
                canManage={canManage}
                onEdit={() => setMode({ kind: "edit", p })}
              />
            ))}
          </ul>
        </div>
      )}

      {mode?.kind === "new" && (
        <ProdutorDialog linhas={linhas} onClose={() => setMode(null)} />
      )}
      {mode?.kind === "edit" && (
        <ProdutorDialog linhas={linhas} produtor={mode.p} onClose={() => setMode(null)} />
      )}
    </>
  );
}

function ProdutorRow({
  p,
  canManage,
  onEdit,
}: {
  p: ProdutorRow;
  canManage: boolean;
  onEdit: () => void;
}) {
  const [pending, start] = useTransition();
  const handleToggle = () => {
    if (!confirm(`${p.ativo ? "Desativar" : "Reativar"} ${p.nome}?`)) return;
    start(async () => {
      const res = await toggleProdutorAction(p.id, !p.ativo);
      if (res.ok) toast.success(`${p.nome} ${p.ativo ? "desativado" : "reativado"}`);
      else toast.error(res.error);
    });
  };

  return (
    <li className="flex items-center gap-3 p-3 sm:p-4">
      <div
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
          p.ativo ? "bg-secondary" : "bg-muted text-muted-foreground"
        )}
      >
        {p.nome.charAt(0).toUpperCase()}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn("truncate font-semibold", !p.ativo && "text-muted-foreground line-through")}>
            {p.nome}
          </span>
          <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-emerald-500">
            {p.linhaNome}
          </span>
          {!p.ativo && (
            <span className="rounded bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-rose-500">
              inativo
            </span>
          )}
        </div>
        <div className="mt-0.5 truncate text-xs text-muted-foreground tabular">
          {p.coletasCount} coleta{p.coletasCount === 1 ? "" : "s"} no histórico
          {p.observacoes && <> · {p.observacoes}</>}
        </div>
      </div>
      {canManage && (
        <div className="flex shrink-0 items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Editar" onClick={onEdit}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            aria-label={p.ativo ? "Desativar" : "Reativar"}
            onClick={handleToggle}
            disabled={pending}
          >
            {pending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : p.ativo ? (
              <PowerOff className="h-3.5 w-3.5 text-rose-500" />
            ) : (
              <Power className="h-3.5 w-3.5 text-emerald-500" />
            )}
          </Button>
        </div>
      )}
    </li>
  );
}

function FilterBar({
  linhas,
  canManage,
  onNew,
}: {
  linhas: LinhaOption[];
  canManage: boolean;
  onNew: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const [q, setQ] = useState(search.get("q") ?? "");

  useEffect(() => {
    const id = setTimeout(() => {
      const params = new URLSearchParams(search.toString());
      if (q.trim()) params.set("q", q.trim());
      else params.delete("q");
      router.replace(`${pathname}?${params.toString()}`);
    }, 250);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const setParam = (k: string, v: string) => {
    const params = new URLSearchParams(search.toString());
    if (v) params.set(k, v);
    else params.delete(k);
    router.replace(`${pathname}?${params.toString()}`);
  };

  const linha = search.get("linha") ?? "";
  const inactive = search.get("inactive") === "1";

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
          Lista de produtores
        </h2>
        {canManage && (
          <Button size="sm" className="h-9 gap-1.5" onClick={onNew}>
            <Plus className="h-4 w-4" />
            Novo produtor
          </Button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card/60 p-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="h-9 pl-8 pr-8"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ("")}
              aria-label="Limpar"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <select
          value={linha}
          onChange={(e) => setParam("linha", e.target.value)}
          className="h-9 rounded-md border border-input bg-background px-2 text-sm"
        >
          <option value="">Todas as linhas</option>
          {linhas.map((l) => (
            <option key={l.id} value={l.id}>{l.nome}</option>
          ))}
        </select>
        <Button
          size="sm"
          variant={inactive ? "default" : "outline"}
          onClick={() => setParam("inactive", inactive ? "" : "1")}
          className="h-9 text-xs"
        >
          {inactive ? "✓ Incluindo inativos" : "Incluir inativos"}
        </Button>
      </div>
    </div>
  );
}

function ProdutorDialog({
  produtor,
  linhas,
  onClose,
}: {
  produtor?: ProdutorRow;
  linhas: LinhaOption[];
  onClose: () => void;
}) {
  const editing = !!produtor;
  const [nome, setNome] = useState(produtor?.nome ?? "");
  const [linhaId, setLinhaId] = useState(produtor?.linhaId ?? linhas[0]?.id ?? "");
  const [observacoes, setObservacoes] = useState(produtor?.observacoes ?? "");
  const [pending, start] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return toast.error("Informe o nome");
    if (!linhaId) return toast.error("Selecione a linha");
    start(async () => {
      const res = await upsertProdutorAction({
        id: produtor?.id,
        nome: nome.trim(),
        linhaId,
        observacoes: observacoes.trim() || null,
      });
      if (res.ok) {
        toast.success(editing ? "Produtor atualizado" : "Produtor criado");
        onClose();
      } else toast.error(res.error);
    });
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {editing ? <Pencil className="h-4 w-4" /> : <User className="h-4 w-4" />}
            {editing ? "Editar produtor" : "Novo produtor"}
          </DialogTitle>
          <DialogDescription>
            Cadastre os produtores de leite. Cada produtor pertence a uma linha.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label htmlFor="p-nome" className="mb-1.5 block text-xs">Nome</Label>
            <Input
              id="p-nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Nome do produtor"
              maxLength={80}
              className="h-11"
              autoFocus
              disabled={pending}
            />
          </div>
          <div>
            <Label htmlFor="p-linha" className="mb-1.5 block text-xs">Linha</Label>
            <select
              id="p-linha"
              value={linhaId}
              onChange={(e) => setLinhaId(e.target.value)}
              className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
              disabled={pending}
            >
              {linhas.map((l) => (
                <option key={l.id} value={l.id}>{l.nome}</option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="p-obs" className="mb-1.5 block text-xs">Observações</Label>
            <Input
              id="p-obs"
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Opcional"
              maxLength={280}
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
      <User className="mb-2 h-6 w-6 text-muted-foreground" />
      <p className="font-semibold">Nenhum produtor encontrado</p>
      <p className="mt-1 text-sm text-muted-foreground">
        Ajuste os filtros ou cadastre um novo produtor.
      </p>
    </div>
  );
}
