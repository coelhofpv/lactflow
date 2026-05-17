"use client";

import { useState } from "react";
import { PRODUCTS, type ProductDef, TYPE_LABEL } from "@/lib/constants/products";
import { EntryDialog } from "./entry-dialog";

export function ProductGrid({ operatorName }: { operatorName: string }) {
  const [selected, setSelected] = useState<ProductDef | null>(null);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {PRODUCTS.map((p) => (
          <ProductCard key={p.slug} product={p} onSelect={() => setSelected(p)} />
        ))}
      </div>

      <EntryDialog
        operatorName={operatorName}
        product={selected}
        open={!!selected}
        onOpenChange={(open) => !open && setSelected(null)}
      />
    </>
  );
}

function ProductCard({ product, onSelect }: { product: ProductDef; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`
        group relative flex aspect-square flex-col justify-between overflow-hidden rounded-2xl
        bg-gradient-to-br ${product.accent} p-4 text-left text-white shadow-lg shadow-black/10
        transition-all duration-150
        active:scale-[0.97] active:shadow-md
        focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40
        sm:p-5
      `}
    >
      <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
      <div className="relative z-10 flex flex-col">
        <span className="inline-block w-fit rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-sm">
          {TYPE_LABEL[product.type]}
        </span>
      </div>
      <div className="relative z-10 flex flex-col gap-1">
        <span className="text-lg font-bold leading-tight drop-shadow-sm sm:text-xl">
          {product.name}
        </span>
        {product.packageSizes && (
          <span className="text-xs font-medium text-white/80">
            {product.packageSizes.map((g) => `${g}g`).join(" • ")}
          </span>
        )}
        <span className="mt-1 inline-flex items-center text-xs font-semibold text-white/90">
          Tocar para registrar →
        </span>
      </div>
    </button>
  );
}
