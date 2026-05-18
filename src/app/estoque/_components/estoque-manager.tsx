"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Boxes,
  Loader2,
  Minus,
  Pencil,
  Plus,
  Power,
  PowerOff,
  Search,
  X,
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
import {
  adjustEstoqueAction,
  toggleItemEstoqueAction,
  upsertItemEstoqueAction,
} from "../actions";

export type Categoria = "ALMOXARIFADO" | "INGREDIENTES" | "LIMPEZA";
export type Unidade = "GALAO" | "SACO_25KG" | "UNIDADE";

export type EstoqueItem = {
  id: string;
  nome: string;
  categoria: Categoria;
  unidade: Unidade;
  quantidade: number;
  estoqueMinimo: number;
  observacoes: string | null;
  ativo: boolean;
};

const CATEGORIA_LABEL: Record<Categoria | "TODOS", string> = {
  TODOS: "Todos",
  ALMOXARIFADO: "Almoxarifado",
  INGREDIENTES: "Ingredientes",
  LIMPEZA: "Limpeza",
};
const UNIDADE_LABEL: Record<Unidade, string> = {
  GALAO: "galão",
  SACO_25KG: "saco 25kg",
  UNIDADE: "un",
};

type Props = { items: EstoqueItem[]; canManage: boolean };
type Mode = { kind: "new" } | { kind: "edit"; item: EstoqueItem } | null;

export function EstoqueManager({ items, canManage }: Props) {
  const [mode, setMode] = useState<Mode>(null);
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const [q, setQ] = useState(search.get("q") ?? "");
  const cat = (search.get("cat") ?? "TODOS") as Categoria | "TODOS";

  useEffect(() => {
    const id = setTimeout(() => {
      const p = new URLSearchParams(search.toString());
      if (q.trim()) p.set("q", q.trim()); else p.delete("q");
      router.replace(`${pathname}?${p.toString()}`, { scroll: false });
    }, 250);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const setCat = (v: string) => {
    const p = new URLSearchParams(search.toString());
    if (v && v !== "TODOS") p.set("cat", v); else p.delete("cat");
    router.replace(`${pathname}?${p.toString()}`, { scroll: false });
  };

  const visible = useMemo(() => {
    const qn = q.trim().toLowerCase();
    return items.filter((i) =>
      (cat === "TODOS" || i.categoria === cat) &&
      (!qn || i.nome.toLowerCase().includes(qn))
    );
  }, [items, q, cat]);

  const lowCount = items.filter((i) => i.ativo && i.quantidade < i.estoqueMinimo).length;

  return (
    <div className="space-y-4">
      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card/60 p-3">
        <div className="relative min-w-[160px] flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar item..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="h-10 pl-8 pr-8"
          />
          {q && (
            <button type="button" onClick={() => setQ("")} aria-label="Limpar"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-1 rounded-md border border-border bg-background p-0.5">
          {(["TODOS", "ALMOXARIFADO", "INGREDIENTES", "LIMPEZA"] as const).map((c) => (
            <button key={c} type="button" onClick={() => setCat(c)}
              className={cn(
                "rounded px-2 py-1.5 text-[11px] font-medium uppercase tracking-wide transition-colors",
                cat === c ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"
              )}>
              {CATEGORIA_LABEL[c]}
            </button>
          ))}
        </div>
        {canManage && (
          <Button size="sm" className="h-10 gap-1.5" onClick={() => setMode({ kind: "new" })}>
            <Plus className="h-4 w-4" /> Novo
          </Button>
        )}
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SummaryTile label="Itens" value={items.length} />
        <SummaryTile label="Ativos" value={items.filter((i) => i.ativo).length} />
        <SummaryTile label="Filtrados" value={visible.length} />
        <SummaryTile
          label="Abaixo do mínimo"
          value={lowCount}
          alert={lowCount > 0}
        />
      </div>

      {/* Lista */}
      {visible.length === 0 ? (
        <Empty />
      ) : (
        <ul className="overflow-hidden rounded-xl border border-border bg-card">
          {visible.map((i) => (
            <Row
              key={i.id}
              item={i}
              canManage={canManage}
              onEdit={() => setMode({ kind: "edit", item: i })}
            />
          ))}
        </ul>
      )}

      {mode?.kind === "new" && <ItemDialog onClose={() => setMode(null)} />}
      {mode?.kind === "edit" && <ItemDialog item={mode.item} onClose={() => setMode(null)} />}
    </div>
  );
}

function Row({ item, canManage, onEdit }: { item: EstoqueItem; canManage: boolean; onEdit: () => void }) {
  const [busy, start] = useTransition();
  const low = item.ativo && item.quantidade < item.estoqueMinimo;

  const adjust = (delta: number) => {
    start(async () => {
      const r = await adjustEstoqueAction(item.id, delta);
      if (!r.ok) toast.error(r.error);
    });
  };
  const toggle = () => {
    if (!confirm(`${item.ativo ? "Desativar" : "Reativar"} ${item.nome}?`)) return;
    start(async () => {
      const r = await toggleItemEstoqueAction(item.id, !item.ativo);
      if (r.ok) toast.success(`${item.nome} ${item.ativo ? "desativado" : "reativado"}`);
      else toast.error(r.error);
    });
  };

  return (
    <li
      className={cn(
        "flex flex-wrap items-center gap-3 border-b border-border p-3 last:border-b-0",
        !item.ativo && "opacity-60"
      )}
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn("truncate font-semibold", !item.ativo && "line-through")}>
            {item.nome}
          </span>
          <span className="rounded bg-secondary px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide text-muted-foreground">
            {CATEGORIA_LABEL[item.categoria]}
          </span>
          {low && (
            <span className="inline-flex items-center gap-1 rounded bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-rose-500">
              <AlertTriangle className="h-2.5 w-2.5" /> baixo
            </span>
          )}
        </div>
        <div className="mt-0.5 text-xs tabular text-muted-foreground">
          mín {item.estoqueMinimo} · {UNIDADE_LABEL[item.unidade]}
          {item.observacoes && <span> · {item.observacoes}</span>}
        </div>
      </div>

      {/* Stepper */}
      <div className="flex shrink-0 items-center gap-1.5">
        <Button
          variant="outline" size="icon" className="h-9 w-9"
          aria-label="Diminuir" disabled={busy || item.quantidade <= 0}
          onClick={() => adjust(-1)}
        >
          <Minus className="h-3.5 w-3.5" />
        </Button>
        <div className={cn(
          "min-w-[3rem] rounded-md border px-2 py-1.5 text-center text-lg font-bold tabular-nums",
          low ? "border-rose-500/40 text-rose-500" : "border-border"
        )}>
          {item.quantidade}
        </div>
        <Button
          variant="outline" size="icon" className="h-9 w-9"
          aria-label="Aumentar" disabled={busy}
          onClick={() => adjust(1)}
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>

      {canManage && (
        <div className="flex shrink-0 items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Editar" onClick={onEdit}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost" size="icon" className="h-8 w-8"
            aria-label={item.ativo ? "Desativar" : "Reativar"} onClick={toggle} disabled={busy}
          >
            {item.ativo ? <PowerOff className="h-3.5 w-3.5 text-rose-500" /> : <Power className="h-3.5 w-3.5 text-emerald-500" />}
          </Button>
        </div>
      )}
    </li>
  );
}

function SummaryTile({ label, value, alert }: { label: string; value: number; alert?: boolean }) {
  return (
    <div className={cn("rounded-xl border bg-card p-3", alert ? "border-rose-500/30 bg-rose-500/5" : "border-border")}>
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className={cn("text-xl font-bold tabular tracking-tight", alert && "text-rose-500")}>{value}</div>
    </div>
  );
}

function Empty() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-card/40 py-10 text-center">
      <Boxes className="mb-2 h-6 w-6 text-muted-foreground" />
      <p className="text-sm font-semibold">Nenhum item</p>
      <p className="mt-1 text-xs text-muted-foreground">Ajuste filtros ou crie um novo item.</p>
    </div>
  );
}

function ItemDialog({ item, onClose }: { item?: EstoqueItem; onClose: () => void }) {
  const editing = !!item;
  const [nome, setNome] = useState(item?.nome ?? "");
  const [categoria, setCategoria] = useState<Categoria>(item?.categoria ?? "ALMOXARIFADO");
  const [unidade, setUnidade] = useState<Unidade>(item?.unidade ?? "UNIDADE");
  const [quantidade, setQuantidade] = useState(String(item?.quantidade ?? 0));
  const [minimo, setMinimo] = useState(String(item?.estoqueMinimo ?? 0));
  const [obs, setObs] = useState(item?.observacoes ?? "");
  const [pending, start] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return toast.error("Nome obrigatório");
    start(async () => {
      const r = await upsertItemEstoqueAction({
        id: item?.id,
        nome: nome.trim(),
        categoria,
        unidade,
        quantidade: Number(quantidade.replace(",", ".")) || 0,
        estoqueMinimo: Number(minimo.replace(",", ".")) || 0,
        observacoes: obs.trim() || null,
      });
      if (r.ok) { toast.success(editing ? "Item atualizado" : "Item criado"); onClose(); }
      else toast.error(r.error);
    });
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {editing ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editing ? "Editar item" : "Novo item"}
          </DialogTitle>
          <DialogDescription>Cadastro do estoque (almoxarifado · ingredientes · limpeza).</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <Label htmlFor="e-nome" className="mb-1.5 block text-xs">Nome</Label>
            <Input id="e-nome" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={80} autoFocus className="h-11" disabled={pending} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="e-cat" className="mb-1.5 block text-xs">Categoria</Label>
              <select id="e-cat" value={categoria} onChange={(e) => setCategoria(e.target.value as Categoria)}
                disabled={pending} className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option value="ALMOXARIFADO">Almoxarifado</option>
                <option value="INGREDIENTES">Ingredientes</option>
                <option value="LIMPEZA">Limpeza</option>
              </select>
            </div>
            <div>
              <Label htmlFor="e-un" className="mb-1.5 block text-xs">Unidade</Label>
              <select id="e-un" value={unidade} onChange={(e) => setUnidade(e.target.value as Unidade)}
                disabled={pending} className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option value="UNIDADE">Unidade</option>
                <option value="GALAO">Galão</option>
                <option value="SACO_25KG">Saco 25kg</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="e-qtd" className="mb-1.5 block text-xs">Quantidade</Label>
              <Input id="e-qtd" inputMode="decimal" value={quantidade}
                onChange={(e) => setQuantidade(e.target.value.replace(/[^\d.,]/g, ""))}
                className="h-11 text-center tabular-nums" disabled={pending} />
            </div>
            <div>
              <Label htmlFor="e-min" className="mb-1.5 block text-xs">Estoque mínimo</Label>
              <Input id="e-min" inputMode="decimal" value={minimo}
                onChange={(e) => setMinimo(e.target.value.replace(/[^\d.,]/g, ""))}
                className="h-11 text-center tabular-nums" disabled={pending} />
            </div>
          </div>
          <div>
            <Label htmlFor="e-obs" className="mb-1.5 block text-xs">Observações</Label>
            <Input id="e-obs" value={obs} onChange={(e) => setObs(e.target.value)} maxLength={280} className="h-11" disabled={pending} />
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="ghost" onClick={onClose} disabled={pending}>Cancelar</Button>
            <Button type="submit" disabled={pending} className="gap-1.5">
              {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Salvar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
