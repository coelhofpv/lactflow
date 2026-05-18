"use client";

import { useEffect, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { NumericKeypad } from "./numeric-keypad";
import { loginAction } from "../actions";
import type { OperatorPublic } from "@/lib/auth/operator";

const ACCENTS = [
  "from-emerald-500 to-emerald-700",
  "from-sky-500 to-sky-700",
  "from-violet-500 to-violet-700",
  "from-amber-500 to-amber-700",
  "from-rose-500 to-rose-700",
  "from-fuchsia-500 to-fuchsia-700",
  "from-cyan-500 to-cyan-700",
  "from-orange-500 to-orange-700",
];

type Props = { operators: OperatorPublic[] };

export function LoginScreen({ operators }: Props) {
  const search = useSearchParams();
  // Sanitiza: apenas paths internos (impede ?next=http://attacker.com)
  const nextRaw = search.get("next");
  const next = nextRaw && nextRaw.startsWith("/") && !nextRaw.startsWith("//") ? nextRaw : "/dashboard";

  const [selected, setSelected] = useState<OperatorPublic | null>(null);
  const [pin, setPin] = useState("");
  const [pending, startTransition] = useTransition();

  // Auto-submit quando atingir 4 dígitos
  useEffect(() => {
    if (!selected || pin.length !== 4 || pending) return;
    startTransition(async () => {
      const res = await loginAction(selected.id, pin);
      if (res.ok) {
        toast.success(`Olá, ${res.operator.name}`);
        // Full page navigation — garante que o navegador inclua o cookie
        // recém-setado e que o middleware veja a sessão. Evita race com
        // router.refresh() em mobile (especialmente em PWA com SW).
        if (typeof window !== "undefined") {
          console.log("[login] sucesso, redirecionando para", next);
          window.location.assign(next);
        }
      } else {
        toast.error(res.error);
        setPin("");
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin, selected, pending]);

  // ── Sem operador escolhido: grade de operadores ───────────────────────────
  if (!selected) {
    return (
      <div className="space-y-5">
        <div className="text-center">
          <h2 className="text-lg font-semibold sm:text-xl">Selecione o operador</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Toque no seu nome para continuar
          </p>
        </div>

        {operators.length === 0 ? (
          <EmptyOperators />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {operators.map((op, i) => (
              <OperatorTile
                key={op.id}
                operator={op}
                accent={ACCENTS[i % ACCENTS.length]}
                onSelect={() => setSelected(op)}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // ── Operador escolhido: keypad ────────────────────────────────────────────
  const initial = selected.name.charAt(0).toUpperCase();
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            setSelected(null);
            setPin("");
          }}
          aria-label="Voltar"
          disabled={pending}
          className="h-10 w-10"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex flex-1 items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-lg font-semibold text-primary">
            {initial}
          </div>
          <div className="min-w-0">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">
              Operador
            </div>
            <div className="truncate text-base font-semibold">{selected.name}</div>
          </div>
        </div>
      </div>

      <div className="relative">
        <NumericKeypad value={pin} onChange={setPin} length={4} disabled={pending} />
        {pending && (
          <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-background/70 backdrop-blur-sm">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
          </div>
        )}
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Esqueceu o PIN? Peça ao administrador para redefinir.
      </p>
    </div>
  );
}

function OperatorTile({
  operator,
  accent,
  onSelect,
}: {
  operator: OperatorPublic;
  accent: string;
  onSelect: () => void;
}) {
  const initial = operator.name.charAt(0).toUpperCase();
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`
        group relative flex aspect-square flex-col justify-between overflow-hidden rounded-2xl
        bg-gradient-to-br ${accent} p-4 text-left text-white shadow-lg
        transition-all duration-150
        active:scale-[0.97]
        focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40
      `}
    >
      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
      <span className="relative z-10 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-2xl font-bold backdrop-blur-sm">
        {initial}
      </span>
      <div className="relative z-10">
        <div className="truncate text-base font-bold leading-tight drop-shadow-sm sm:text-lg">
          {operator.name}
        </div>
        <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/85">
          {operator.role}
        </div>
      </div>
    </button>
  );
}

function EmptyOperators() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card/40 px-6 py-10 text-center">
      <p className="font-semibold">Nenhum operador cadastrado</p>
      <p className="mt-1 text-sm text-muted-foreground">
        Rode <code className="rounded bg-muted px-1.5 py-0.5">npm run db:seed</code> para criar o administrador padrão (PIN 0000).
      </p>
    </div>
  );
}
