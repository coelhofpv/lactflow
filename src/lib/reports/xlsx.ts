import * as XLSX from "xlsx";
import type { ReportData } from "./types";

export function buildReportXlsx(data: ReportData): Buffer {
  const wb = XLSX.utils.book_new();

  // ── Resumo ───────────────────────────────────────────────────────────────
  const summary: (string | number)[][] = [
    ["LactFlow Pulse — Relatório de produção"],
    [data.periodLabel],
    [],
    ["Lançamentos", data.summary.entries],
    ["Peças", data.summary.pieces],
    ["Peso (kg)", Number(data.summary.kg.toFixed(3))],
    ["Operadores", data.summary.operators],
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summary);
  wsSummary["!cols"] = [{ wch: 24 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, "Resumo");

  // ── Por produto ──────────────────────────────────────────────────────────
  const productRows = [
    ["Produto", "Tipo", "Lançamentos", "Peças", "Peso (kg)", "Pacotes 200g", "Pacotes 350g", "Pacotes 500g"],
    ...data.byProduct.map((p) => [
      p.name,
      p.type,
      p.count,
      p.pieces,
      Number(p.kg.toFixed(3)),
      p.packages200,
      p.packages350,
      p.packages500,
    ]),
  ];
  const wsProducts = XLSX.utils.aoa_to_sheet(productRows);
  wsProducts["!cols"] = [
    { wch: 24 }, { wch: 18 }, { wch: 14 }, { wch: 10 },
    { wch: 12 }, { wch: 14 }, { wch: 14 }, { wch: 14 },
  ];
  XLSX.utils.book_append_sheet(wb, wsProducts, "Produtos");

  // ── Por operador ─────────────────────────────────────────────────────────
  const operatorRows = [
    ["Operador", "Lançamentos", "Peças", "Peso (kg)"],
    ...data.byOperator.map((o) => [o.name, o.count, o.pieces, Number(o.kg.toFixed(3))]),
  ];
  const wsOps = XLSX.utils.aoa_to_sheet(operatorRows);
  wsOps["!cols"] = [{ wch: 28 }, { wch: 14 }, { wch: 10 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, wsOps, "Operadores");

  // ── Por dia / Por mês ────────────────────────────────────────────────────
  if (data.byDay && data.byDay.length > 0) {
    const rows = [
      ["Dia", "Lançamentos", "Peças", "Peso (kg)"],
      ...data.byDay.map((d) => [d.date, d.count, d.pieces, Number(d.kg.toFixed(3))]),
    ];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws["!cols"] = [{ wch: 12 }, { wch: 14 }, { wch: 10 }, { wch: 12 }];
    XLSX.utils.book_append_sheet(wb, ws, "Por dia");
  }

  if (data.byMonth && data.byMonth.length > 0) {
    const rows = [
      ["Mês", "Lançamentos", "Peças", "Peso (kg)"],
      ...data.byMonth.map((m) => [m.month, m.count, m.pieces, Number(m.kg.toFixed(3))]),
    ];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws["!cols"] = [{ wch: 12 }, { wch: 14 }, { wch: 10 }, { wch: 12 }];
    XLSX.utils.book_append_sheet(wb, ws, "Por mês");
  }

  // ignored: usar Buffer pra escrever
  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx", compression: true });
  return buf as Buffer;
}

export function buildReportFilename(data: ReportData, format: "pdf" | "xlsx"): string {
  const slug = data.periodLabel
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `lactflow-${slug}.${format}`;
}
