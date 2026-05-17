/** Formatadores PT-BR para chão de fábrica. */

const NF_INT = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const NF_KG = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const NF_TIME = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
});

export function fmtInt(n: number | string | null | undefined): string {
  if (n == null) return "—";
  return NF_INT.format(Number(n));
}

export function fmtKg(n: number | string | null | undefined): string {
  if (n == null) return "—";
  return `${NF_KG.format(Number(n))} kg`;
}

export function fmtTime(d: Date | string): string {
  return NF_TIME.format(new Date(d));
}

export function fmtGrams(g: number): string {
  return g >= 1000 ? `${(g / 1000).toFixed(g % 1000 === 0 ? 0 : 1)} kg` : `${g} g`;
}

export function fmtRelative(d: Date | string): string {
  const date = new Date(d);
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (seconds < 10) return "agora";
  if (seconds < 60) return `há ${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `há ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `há ${hours}h`;
  return fmtTime(date);
}
