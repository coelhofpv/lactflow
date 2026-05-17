import type { MeasurementType } from "@prisma/client";

export type ReportPeriod = "daily" | "weekly" | "monthly" | "annual";
export type ReportFormat = "pdf" | "xlsx";

export type ReportSummary = {
  entries: number;
  pieces: number;
  kg: number;
  operators: number;
};

export type ReportByProduct = {
  slug: string;
  name: string;
  type: MeasurementType;
  count: number;
  pieces: number;
  kg: number;
  packages200: number;
  packages350: number;
  packages500: number;
};

export type ReportByOperator = {
  name: string;
  count: number;
  pieces: number;
  kg: number;
};

export type ReportByDay = {
  date: string;   // dd/MM
  count: number;
  pieces: number;
  kg: number;
};

export type ReportByMonth = {
  month: string;  // MM/yyyy
  count: number;
  pieces: number;
  kg: number;
};

export type ReportData = {
  period: ReportPeriod;
  periodLabel: string;     // "Diário · 17/05/2026", "Mensal · maio/2026"
  startDate: Date;
  endDate: Date;
  summary: ReportSummary;
  byProduct: ReportByProduct[];
  byOperator: ReportByOperator[];
  byDay?: ReportByDay[];   // weekly + monthly
  byMonth?: ReportByMonth[]; // annual
};

export const PERIOD_LABEL: Record<ReportPeriod, string> = {
  daily: "Diário",
  weekly: "Semanal",
  monthly: "Mensal",
  annual: "Anual",
};
