import type { MeasurementType } from "@prisma/client";

export type ProductionItemInput = {
  measurementType: MeasurementType;
  pieces?: number | null;
  weightKg?: number | string | null;
  packageSize?: number | null;
  packageQty?: number | null;
};

/**
 * Calcula o peso total (kg) de um item de produção.
 * - PIECE: 0 (não há peso)
 * - WEIGHT: weightKg
 * - WEIGHT_PACKAGED: (packageSize * packageQty) / 1000
 */
export function calcWeightKg(item: ProductionItemInput): number {
  switch (item.measurementType) {
    case "PIECE":
      return 0;
    case "WEIGHT":
      return Number(item.weightKg ?? 0);
    case "WEIGHT_PACKAGED":
      return ((item.packageSize ?? 0) * (item.packageQty ?? 0)) / 1000;
    default:
      return 0;
  }
}

/** Conta peças (apenas PIECE — os outros tipos retornam 0). */
export function calcPieces(item: ProductionItemInput): number {
  return item.measurementType === "PIECE" ? item.pieces ?? 0 : 0;
}

/** Pacotes embalados (apenas WEIGHT_PACKAGED). */
export function calcPackages(item: ProductionItemInput): number {
  return item.measurementType === "WEIGHT_PACKAGED" ? item.packageQty ?? 0 : 0;
}

export const PRODUCT_LABELS: Record<MeasurementType, string> = {
  PIECE: "Por peça",
  WEIGHT: "Por peso",
  WEIGHT_PACKAGED: "Embalagem fixa",
};
