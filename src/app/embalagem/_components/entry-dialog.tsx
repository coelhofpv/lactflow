"use client";

import { useEffect, useState, useTransition } from "react";
import { Minus, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { nanoid } from "nanoid";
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
import type { ProductDef } from "@/lib/constants/products";
import { fmtGrams, fmtKg } from "@/lib/format";
import { createEntry } from "../actions";
import { enqueueEntry } from "@/lib/offline/queue";
import { useNetworkStatus } from "@/hooks/use-network-status";

type Props = {
  operatorName: string;
  product: ProductDef | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function EntryDialog({ operatorName, product, open, onOpenChange }: Props) {
  const operator = operatorName;
  const online = useNetworkStatus();
  const [pending, startTransition] = useTransition();

  // ─── State por tipo ──────────────────────────────────────────────────────
  const [quantity, setQuantity] = useState<number>(1);
  const [weightKg, setWeightKg] = useState<string>("");
  const [packageSize, setPackageSize] = useState<number | null>(null);

  // Reset ao abrir/trocar de produto
  useEffect(() => {
    if (!product) return;
    setQuantity(1);
    setWeightKg("");
    setPackageSize(product.packageSizes?.[1] ?? null);
  }, [product]);

  if (!product) return null;

  const handleSubmit = () => {
    if (!operator) {
      toast.error("Informe o nome do operador no topo.");
      return;
    }

    // clientId é o ÚNICO id de cada lançamento — vale tanto online quanto offline
    const clientId = nanoid();
    let payload: Parameters<typeof createEntry>[0];
    let summary: string;
    let snapshot: {
      type: "PIECE" | "WEIGHT" | "WEIGHT_PACKAGED";
      quantity: number | null;
      weightKg: number | null;
      packageSize: number | null;
    };

    if (product.type === "PIECE") {
      if (quantity < 1) return toast.error("Quantidade deve ser ≥ 1");
      payload = { productSlug: product.slug, type: "PIECE", quantity, clientId };
      summary = `${quantity} peças • ${operator}`;
      snapshot = { type: "PIECE", quantity, weightKg: null, packageSize: null };
    } else if (product.type === "WEIGHT") {
      const kg = Number(weightKg.replace(",", "."));
      if (!Number.isFinite(kg) || kg <= 0) return toast.error("Peso inválido");
      payload = { productSlug: product.slug, type: "WEIGHT", weightKg: kg, clientId };
      summary = `${weightKg} kg • ${operator}`;
      snapshot = { type: "WEIGHT", quantity: null, weightKg: kg, packageSize: null };
    } else {
      if (!packageSize) return toast.error("Escolha o tamanho do pacote");
      if (quantity < 1) return toast.error("Quantidade de pacotes deve ser ≥ 1");
      payload = {
        productSlug: product.slug,
        type: "WEIGHT_PACKAGED",
        packageSize,
        packageQty: quantity,
        clientId,
      };
      summary = `${quantity}× ${packageSize}g = ${fmtKg((packageSize * quantity) / 1000)} • ${operator}`;
      snapshot = {
        type: "WEIGHT_PACKAGED",
        quantity,
        weightKg: (packageSize * quantity) / 1000,
        packageSize,
      };
    }

    startTransition(async () => {
      // Modo offline: vai direto pra fila e fecha o dialog
      if (!online) {
        await enqueueOffline(clientId, snapshot);
        toast.success(`Salvo offline · ${product.name}`, {
          description: `${summary} — sincroniza quando voltar a rede.`,
        });
        onOpenChange(false);
        window.dispatchEvent(new CustomEvent("lactflow:sync"));
        return;
      }

      // Modo online: tenta direto. Se rede falhar no meio do submit, enfileira.
      try {
        const res = await createEntry(payload);
        if (res.ok) {
          toast.success(`${product.name} registrado`, { description: summary });
          onOpenChange(false);
          return;
        }
        toast.error(res.error);
      } catch (err) {
        // Falha de rede no meio do submit (Server Action sem resposta) — fila local
        await enqueueOffline(clientId, snapshot);
        toast.warning(`Sem conexão · ${product.name} salvo`, {
          description: `${summary} — vai sincronizar automaticamente.`,
        });
        onOpenChange(false);
        window.dispatchEvent(new CustomEvent("lactflow:sync"));
        console.error("[entry] enqueued após erro de rede:", err);
      }
    });

    async function enqueueOffline(
      cid: string,
      snap: { type: "PIECE" | "WEIGHT" | "WEIGHT_PACKAGED"; quantity: number | null; weightKg: number | null; packageSize: number | null }
    ) {
      await enqueueEntry({
        clientId: cid,
        productSlug: product!.slug,
        productName: product!.name,
        type: snap.type,
        quantity: snap.quantity,
        weightKg: snap.weightKg,
        packageSize: snap.packageSize,
        operator,
        createdAt: Date.now(),
        attempts: 0,
        status: "pending",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 sm:max-w-lg">
        <div className={`bg-gradient-to-br ${product.accent} px-6 pb-5 pt-6 text-white sm:rounded-t-lg`}>
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold leading-tight text-white">
              {product.name}
            </DialogTitle>
            <DialogDescription className="text-white/85">
              {product.type === "PIECE" && "Conte as peças embaladas"}
              {product.type === "WEIGHT" && "Informe o peso embalado em kg"}
              {product.type === "WEIGHT_PACKAGED" && "Escolha o pacote e a quantidade"}
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="space-y-5 px-6 py-5">
          {product.type === "PIECE" && (
            <PieceInput value={quantity} onChange={setQuantity} />
          )}

          {product.type === "WEIGHT" && (
            <WeightInput value={weightKg} onChange={setWeightKg} />
          )}

          {product.type === "WEIGHT_PACKAGED" && (
            <PackagedInput
              sizes={product.packageSizes ?? []}
              size={packageSize}
              onSize={setPackageSize}
              qty={quantity}
              onQty={setQuantity}
            />
          )}
        </div>

        <DialogFooter className="flex-col gap-2 border-t bg-muted/30 px-6 py-4 sm:flex-row">
          <Button
            type="button"
            variant="ghost"
            size="lg"
            className="h-14 w-full text-base sm:w-auto"
            onClick={() => onOpenChange(false)}
            disabled={pending}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            size="lg"
            className="h-14 w-full text-base font-semibold sm:w-auto"
            onClick={handleSubmit}
            disabled={pending}
          >
            {pending ? <Loader2 className="h-5 w-5 animate-spin" /> : "Registrar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Subcomponentes por tipo ─────────────────────────────────────────────────

function PieceInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div>
      <Label className="mb-2 block text-sm font-medium">Quantidade de peças</Label>
      <div className="flex items-stretch gap-2">
        <Stepper
          onClick={() => onChange(Math.max(1, value - 1))}
          aria-label="Diminuir"
        >
          <Minus className="h-6 w-6" />
        </Stepper>
        <Input
          type="number"
          inputMode="numeric"
          min={1}
          value={value}
          onChange={(e) => onChange(Math.max(1, parseInt(e.target.value || "0", 10)))}
          className="h-20 flex-1 text-center text-4xl font-bold tabular-nums"
        />
        <Stepper onClick={() => onChange(value + 1)} aria-label="Aumentar">
          <Plus className="h-6 w-6" />
        </Stepper>
      </div>
      <div className="mt-3 flex gap-2">
        {[10, 25, 50, 100].map((n) => (
          <Button
            key={n}
            type="button"
            variant="outline"
            size="sm"
            className="h-10 flex-1 text-sm font-semibold"
            onClick={() => onChange(value + n)}
          >
            +{n}
          </Button>
        ))}
      </div>
    </div>
  );
}

function WeightInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <Label className="mb-2 block text-sm font-medium">Peso embalado</Label>
      <div className="relative">
        <Input
          type="text"
          inputMode="decimal"
          placeholder="0,000"
          value={value}
          onChange={(e) => {
            const v = e.target.value.replace(/[^\d.,]/g, "");
            onChange(v);
          }}
          className="h-20 pr-16 text-center text-4xl font-bold tabular-nums"
        />
        <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-xl font-semibold text-muted-foreground">
          kg
        </span>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Use vírgula ou ponto. Ex: 12,345
      </p>
    </div>
  );
}

function PackagedInput({
  sizes,
  size,
  onSize,
  qty,
  onQty,
}: {
  sizes: number[];
  size: number | null;
  onSize: (s: number) => void;
  qty: number;
  onQty: (n: number) => void;
}) {
  const totalKg = size ? (size * qty) / 1000 : 0;

  return (
    <div className="space-y-5">
      <div>
        <Label className="mb-2 block text-sm font-medium">Tamanho do pacote</Label>
        <div className="grid grid-cols-3 gap-2">
          {sizes.map((g) => {
            const active = g === size;
            return (
              <button
                key={g}
                type="button"
                onClick={() => onSize(g)}
                className={`
                  flex h-20 flex-col items-center justify-center rounded-xl border-2 font-bold transition-all
                  ${active
                    ? "border-primary bg-primary text-primary-foreground shadow-md"
                    : "border-border bg-background hover:border-primary/60"
                  }
                  active:scale-[0.97]
                `}
              >
                <span className="text-2xl">{fmtGrams(g)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <Label className="mb-2 block text-sm font-medium">Quantidade de pacotes</Label>
        <div className="flex items-stretch gap-2">
          <Stepper onClick={() => onQty(Math.max(1, qty - 1))} aria-label="Diminuir">
            <Minus className="h-6 w-6" />
          </Stepper>
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            value={qty}
            onChange={(e) => onQty(Math.max(1, parseInt(e.target.value || "0", 10)))}
            className="h-20 flex-1 text-center text-4xl font-bold tabular-nums"
          />
          <Stepper onClick={() => onQty(qty + 1)} aria-label="Aumentar">
            <Plus className="h-6 w-6" />
          </Stepper>
        </div>
      </div>

      {size && (
        <div className="rounded-lg bg-muted px-4 py-3 text-center">
          <span className="text-xs uppercase tracking-wide text-muted-foreground">Peso total</span>
          <div className="text-2xl font-bold tabular-nums">{fmtKg(totalKg)}</div>
        </div>
      )}
    </div>
  );
}

function Stepper({
  children,
  onClick,
  ...rest
}: {
  children: React.ReactNode;
  onClick: () => void;
  "aria-label": string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={rest["aria-label"]}
      className="flex h-20 w-16 items-center justify-center rounded-lg border-2 border-border bg-background text-foreground transition-all hover:border-primary/60 active:scale-95"
    >
      {children}
    </button>
  );
}
