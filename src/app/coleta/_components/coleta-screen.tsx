"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Droplets,
  Loader2,
  Milk,
  Moon,
  Route,
  Sun,
  Sunset,
  User,
  AlertCircle,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  listColetasHojeAction,
  listProdutoresDaLinhaAction,
  upsertColetaAction,
} from "../actions";

type Linha = { id: string; nome: string; motorista: string | null };
type Produtor = { id: string; nome: string; observacoes: string | null };
type Periodo = "MANHA" | "TARDE" | "NOITE";

type RowState = {
  // valor que aparece no input (string pra permitir vazio)
  draft: string;
  // valor último persistido com sucesso
  saved: number | null;
  // status visual
  status: "idle" | "saving" | "saved" | "error";
  errorMsg?: string;
};

const PERIODO_DETECT = (): Periodo => {
  const h = new Date().getHours();
  if (h >= 4 && h < 12) return "MANHA";
  if (h < 18) return "TARDE";
  return "NOITE";
};

const PERIODO_INFO: Record<Periodo, { label: string; icon: typeof Sun }> = {
  MANHA: { label: "Manhã", icon: Sun },
  TARDE: { label: "Tarde", icon: Sunset },
  NOITE: { label: "Noite", icon: Moon },
};

export function ColetaScreen({ linhas, operatorName }: { linhas: Linha[]; operatorName: string }) {
  const [linhaId, setLinhaId] = useState<string | null>(linhas[0]?.id ?? null);
  const [periodo, setPeriodo] = useState<Periodo>(PERIODO_DETECT);

  const linha = useMemo(() => linhas.find((l) => l.id === linhaId), [linhas, linhaId]);

  const [produtores, setProdutores] = useState<Produtor[]>([]);
  const [rows, setRows] = useState<Record<string, RowState>>({});
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");

  // Reset busca ao trocar linha
  useEffect(() => {
    setQuery("");
  }, [linhaId]);

  const filteredProdutores = useMemo(() => {
    const q = normalize(query);
    if (!q) return produtores;
    return produtores.filter((p) => normalize(p.nome).includes(q));
  }, [produtores, query]);

  // Carrega produtores + coletas existentes ao trocar linha/período
  useEffect(() => {
    if (!linhaId) return;
    setLoading(true);
    Promise.all([
      listProdutoresDaLinhaAction(linhaId),
      listColetasHojeAction([]),  // vazio aqui — pedimos depois
    ]).then(async ([prods]) => {
      const ids = prods.map((p) => p.id);
      const existing = await listColetasHojeAction(ids);
      const newRows: Record<string, RowState> = {};
      for (const p of prods) {
        const saved = existing[p.id]?.[periodo] ?? null;
        newRows[p.id] = {
          draft: saved != null ? formatLitros(saved) : "",
          saved,
          status: saved != null ? "saved" : "idle",
        };
      }
      setProdutores(prods);
      setRows(newRows);
      setLoading(false);
    });
  }, [linhaId, periodo]);

  const totalLitros = useMemo(() => {
    let t = 0;
    for (const r of Object.values(rows)) {
      if (r.saved != null) t += r.saved;
    }
    return t;
  }, [rows]);

  const totalRegistros = Object.values(rows).filter((r) => r.saved != null && r.saved > 0).length;

  const updateRow = (id: string, patch: Partial<RowState>) =>
    setRows((cur) => ({ ...cur, [id]: { ...cur[id]!, ...patch } }));

  const saveRow = async (produtorId: string) => {
    const row = rows[produtorId];
    if (!row) return;
    const litros = parseDraft(row.draft);
    if (litros === null) {
      updateRow(produtorId, { status: "error", errorMsg: "Número inválido" });
      return;
    }
    if (litros === row.saved) {
      updateRow(produtorId, { status: row.saved != null ? "saved" : "idle" });
      return;
    }

    updateRow(produtorId, { status: "saving", errorMsg: undefined });
    const res = await upsertColetaAction({ produtorId, periodo, litros });
    if (res.ok) {
      updateRow(produtorId, {
        status: litros > 0 ? "saved" : "idle",
        saved: litros > 0 ? litros : null,
        draft: litros > 0 ? formatLitros(litros) : "",
      });
    } else {
      updateRow(produtorId, { status: "error", errorMsg: res.error });
      toast.error(res.error);
    }
  };

  if (!linha) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-border bg-card/40 p-8 text-center">
        <Route className="mx-auto mb-2 h-6 w-6 text-muted-foreground" />
        <p className="font-semibold">Nenhuma linha ativa</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Peça ao admin para cadastrar e ativar pelo menos uma linha em /dashboard/linhas.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* ── Linha ────────────────────────────────────────────────────────── */}
      <section>
        <div className="mb-2 flex items-end justify-between">
          <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Linha
          </h2>
          {linha.motorista && (
            <span className="text-xs text-muted-foreground">
              motorista: <span className="font-semibold text-foreground">{linha.motorista}</span>
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {linhas.map((l) => {
            const active = l.id === linhaId;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => setLinhaId(l.id)}
                className={cn(
                  "flex items-center gap-2 rounded-xl border p-3 text-left transition-all active:scale-[0.97]",
                  active
                    ? "border-primary bg-primary/10 shadow-sm"
                    : "border-border bg-card hover:border-primary/40"
                )}
              >
                <Route className={cn("h-4 w-4", active ? "text-primary" : "text-muted-foreground")} />
                <span className={cn("text-sm font-semibold leading-tight", active && "text-primary")}>
                  {l.nome.replace(/^Linha\s+/i, "")}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── Período ──────────────────────────────────────────────────────── */}
      <section>
        <h2 className="mb-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
          Período
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {(["MANHA", "TARDE", "NOITE"] as const).map((p) => {
            const Icon = PERIODO_INFO[p].icon;
            const active = p === periodo;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setPeriodo(p)}
                className={cn(
                  "flex h-14 flex-col items-center justify-center gap-0.5 rounded-xl border font-semibold transition-all active:scale-[0.97]",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card hover:border-primary/40"
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="text-xs">{PERIODO_INFO[p].label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── Resumo ───────────────────────────────────────────────────────── */}
      <section className="grid grid-cols-3 gap-2">
        <SummaryTile
          icon={<Droplets className="h-3.5 w-3.5" />}
          label="Total"
          value={`${formatLitros(totalLitros)} L`}
        />
        <SummaryTile
          icon={<User className="h-3.5 w-3.5" />}
          label="Registrados"
          value={`${totalRegistros}/${produtores.length}`}
        />
        <SummaryTile
          icon={<Milk className="h-3.5 w-3.5" />}
          label="Período"
          value={PERIODO_INFO[periodo].label}
        />
      </section>

      {/* ── Lista de produtores ─────────────────────────────────────────── */}
      <section>
        <div className="mb-2 flex items-end justify-between">
          <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Produtores ({query ? `${filteredProdutores.length}/${produtores.length}` : produtores.length})
          </h2>
          <span className="text-[11px] text-muted-foreground">
            Operador: <span className="font-semibold text-foreground">{operatorName}</span>
          </span>
        </div>

        {/* Busca rápida — só aparece quando há +5 produtores */}
        {produtores.length > 5 && (
          <div className="relative mb-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              inputMode="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Buscar entre ${produtores.length} produtores...`}
              className="h-11 w-full rounded-lg border border-border bg-card pl-9 pr-9 text-sm outline-none transition-colors focus:border-primary"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Limpar busca"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        {loading ? (
          <ListSkeleton />
        ) : produtores.length === 0 ? (
          <EmptyProdutores />
        ) : filteredProdutores.length === 0 ? (
          <NoMatch query={query} onClear={() => setQuery("")} />
        ) : (
          <ul className="overflow-hidden rounded-2xl border border-border bg-card">
            {filteredProdutores.map((p) => (
              <ProdutorInputRow
                key={p.id}
                produtor={p}
                row={rows[p.id]!}
                onChange={(draft) => updateRow(p.id, { draft, status: "idle", errorMsg: undefined })}
                onCommit={() => saveRow(p.id)}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/** Remove acentos + lowercase para busca tolerante (ex: "joao" acha "João") */
function normalize(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

function NoMatch({ query, onClear }: { query: string; onClear: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card/40 py-10 text-center">
      <Search className="mb-2 h-5 w-5 text-muted-foreground" />
      <p className="text-sm font-semibold">Nenhum produtor encontrado</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Nada bate com <span className="font-mono text-foreground">&quot;{query}&quot;</span>
      </p>
      <button
        type="button"
        onClick={onClear}
        className="mt-3 text-xs font-medium text-primary hover:underline"
      >
        Limpar busca
      </button>
    </div>
  );
}

function ProdutorInputRow({
  produtor,
  row,
  onChange,
  onCommit,
}: {
  produtor: Produtor;
  row: RowState;
  onChange: (v: string) => void;
  onCommit: () => void;
}) {
  return (
    <li className="flex items-center gap-3 border-b border-border last:border-b-0 p-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold">
        {produtor.nome.charAt(0).toUpperCase()}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold">{produtor.nome}</div>
        {row.status === "error" && row.errorMsg && (
          <div className="mt-0.5 flex items-center gap-1 text-[11px] text-rose-500">
            <AlertCircle className="h-3 w-3" />
            {row.errorMsg}
          </div>
        )}
      </div>
      <div className="relative flex items-center gap-2">
        <input
          type="text"
          inputMode="decimal"
          value={row.draft}
          onChange={(e) => onChange(e.target.value.replace(/[^\d.,]/g, ""))}
          onBlur={onCommit}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          }}
          placeholder="0"
          className={cn(
            "h-12 w-24 rounded-lg border-2 bg-background px-2 text-right text-lg font-bold tabular-nums outline-none transition-colors",
            row.status === "saved"
              ? "border-emerald-500/40 focus:border-emerald-500"
              : row.status === "error"
              ? "border-rose-500/50 focus:border-rose-500"
              : row.status === "saving"
              ? "border-amber-500/50"
              : "border-border focus:border-primary"
          )}
        />
        <span className="text-xs font-medium text-muted-foreground">L</span>
        <StatusIcon status={row.status} />
      </div>
    </li>
  );
}

function StatusIcon({ status }: { status: RowState["status"] }) {
  if (status === "saving") return <Loader2 className="h-4 w-4 animate-spin text-amber-500" />;
  if (status === "saved") return <Check className="h-4 w-4 text-emerald-500" />;
  if (status === "error") return <AlertCircle className="h-4 w-4 text-rose-500" />;
  return <span className="h-4 w-4" aria-hidden />;
}

function SummaryTile({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <div className="mb-1 flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <div className="truncate text-lg font-bold tabular tracking-tight">{value}</div>
    </div>
  );
}

function ListSkeleton() {
  return (
    <ul className="overflow-hidden rounded-2xl border border-border bg-card">
      {Array.from({ length: 4 }).map((_, i) => (
        <li key={i} className="flex items-center gap-3 border-b border-border last:border-b-0 p-3">
          <div className="h-9 w-9 animate-pulse rounded-full bg-secondary" />
          <div className="flex-1 animate-pulse">
            <div className="h-3 w-3/4 rounded bg-secondary" />
          </div>
          <div className="h-12 w-24 animate-pulse rounded-lg bg-secondary" />
        </li>
      ))}
    </ul>
  );
}

function EmptyProdutores() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card/40 py-10 text-center">
      <User className="mb-2 h-6 w-6 text-muted-foreground" />
      <p className="font-semibold">Sem produtores nesta linha</p>
      <p className="mt-1 text-sm text-muted-foreground">
        Vá em /dashboard/produtores para cadastrar.
      </p>
    </div>
  );
}

function formatLitros(n: number): string {
  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: n % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(n);
}

function parseDraft(s: string): number | null {
  const trimmed = s.trim();
  if (!trimmed) return 0;  // input vazio = 0 (deletar)
  const n = Number(trimmed.replace(",", "."));
  if (!Number.isFinite(n) || n < 0 || n > 99999) return null;
  return n;
}

