import type { MeasurementType } from "@prisma/client";

export type ProductDef = {
  slug: string;
  name: string;
  type: MeasurementType;
  packageSizes?: number[]; // gramas — só para WEIGHT_PACKAGED
  accent: string; // cor visual no card (tailwind class)
};

/**
 * 9 produtos do laticínio. Fonte da verdade do chão de fábrica.
 * Ordem propositalmente agrupada: peça → peso → pacote.
 */
export const PRODUCTS: ProductDef[] = [
  // ── PEÇA ─────────────────────────────────────────────────────────────
  { slug: "mussarela-barra",  name: "Mussarela Barra",  type: "PIECE",           accent: "from-amber-500 to-orange-600" },
  { slug: "mussarela-lanche", name: "Mussarela Lanche", type: "PIECE",           accent: "from-yellow-500 to-amber-600" },

  // ── PESO ─────────────────────────────────────────────────────────────
  { slug: "meia-cura",        name: "Meia Cura",        type: "WEIGHT",          accent: "from-stone-500 to-stone-700" },
  { slug: "frescal",          name: "Frescal",          type: "WEIGHT",          accent: "from-sky-500 to-sky-700" },
  { slug: "provolone",        name: "Provolone",        type: "WEIGHT",          accent: "from-rose-500 to-rose-700" },
  { slug: "bola-cabaca",      name: "Bola/Cabaça",      type: "WEIGHT",          accent: "from-emerald-500 to-emerald-700" },
  { slug: "palito-cliente",   name: "Palito Cliente",   type: "WEIGHT",          accent: "from-violet-500 to-violet-700" },

  // ── PACOTE FIXO ──────────────────────────────────────────────────────
  { slug: "palito",           name: "Palito",           type: "WEIGHT_PACKAGED", packageSizes: [200, 350, 500], accent: "from-indigo-500 to-indigo-700" },
  { slug: "nozinho",          name: "Nozinho",          type: "WEIGHT_PACKAGED", packageSizes: [200, 350, 500], accent: "from-fuchsia-500 to-fuchsia-700" },
];

export function findProduct(slug: string): ProductDef | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export const TYPE_LABEL: Record<MeasurementType, string> = {
  PIECE: "Peça",
  WEIGHT: "Peso (kg)",
  WEIGHT_PACKAGED: "Pacote fixo",
};
