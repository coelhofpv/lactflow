/* eslint-disable jsx-a11y/alt-text */
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { ReportData } from "./types";

const COLOR = {
  ink: "#0a0a0b",
  text: "#1f2937",
  mute: "#6b7280",
  line: "#e5e7eb",
  bg: "#ffffff",
  card: "#f9fafb",
  accent: "#059669",
  accentSoft: "#d1fae5",
};

const styles = StyleSheet.create({
  page: {
    backgroundColor: COLOR.bg,
    padding: 36,
    fontFamily: "Helvetica",
    fontSize: 9.5,
    color: COLOR.text,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottom: `1pt solid ${COLOR.line}`,
    paddingBottom: 14,
    marginBottom: 18,
  },
  brand: { flexDirection: "row", alignItems: "center" },
  brandDot: {
    width: 18, height: 18, borderRadius: 4,
    backgroundColor: COLOR.accentSoft, marginRight: 8,
    color: COLOR.accent, fontSize: 11,
    textAlign: "center", lineHeight: 1.6,
    fontFamily: "Helvetica-Bold",
  },
  brandName: { fontSize: 12, fontFamily: "Helvetica-Bold", color: COLOR.ink },
  brandSub: { fontSize: 8, color: COLOR.mute, marginTop: 2 },
  headerRight: { textAlign: "right" },
  reportTitle: { fontSize: 14, fontFamily: "Helvetica-Bold", color: COLOR.ink },
  reportMeta: { fontSize: 8, color: COLOR.mute, marginTop: 2 },

  // Section
  section: { marginBottom: 18 },
  sectionTitle: {
    fontSize: 10, fontFamily: "Helvetica-Bold", color: COLOR.ink,
    marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.8,
  },

  // Summary cards
  summaryGrid: { flexDirection: "row", gap: 8 },
  summaryCard: {
    flex: 1,
    border: `1pt solid ${COLOR.line}`,
    borderRadius: 4,
    padding: 10,
    backgroundColor: COLOR.card,
  },
  summaryLabel: { fontSize: 7, color: COLOR.mute, textTransform: "uppercase", letterSpacing: 0.8 },
  summaryValue: { fontSize: 16, fontFamily: "Helvetica-Bold", color: COLOR.ink, marginTop: 4 },

  // Table
  table: { border: `1pt solid ${COLOR.line}`, borderRadius: 4, overflow: "hidden" },
  thead: { flexDirection: "row", backgroundColor: COLOR.card },
  th: {
    fontSize: 8, fontFamily: "Helvetica-Bold", color: COLOR.mute,
    padding: 7, textTransform: "uppercase", letterSpacing: 0.5,
  },
  tr: { flexDirection: "row", borderTop: `1pt solid ${COLOR.line}` },
  td: { padding: 7, fontSize: 9, color: COLOR.text },
  totals: { flexDirection: "row", borderTop: `1pt solid ${COLOR.line}`, backgroundColor: COLOR.card },
  totalsLabel: { padding: 7, fontSize: 9, fontFamily: "Helvetica-Bold", color: COLOR.ink },
  totalsValue: { padding: 7, fontSize: 9, fontFamily: "Helvetica-Bold", color: COLOR.ink, textAlign: "right" },

  // Footer
  footer: {
    position: "absolute",
    left: 36, right: 36, bottom: 20,
    flexDirection: "row", justifyContent: "space-between",
    fontSize: 8, color: COLOR.mute,
    borderTop: `1pt solid ${COLOR.line}`, paddingTop: 8,
  },
});

const fmtN = (n: number) => new Intl.NumberFormat("pt-BR").format(n);
const fmtKg = (n: number) =>
  `${new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 3, maximumFractionDigits: 3,
  }).format(n)} kg`;

export function ReportPdfDocument({ data }: { data: ReportData }) {
  const generatedAt = format(new Date(), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });

  return (
    <Document title={`LactFlow Pulse · ${data.periodLabel}`}>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.brand}>
            <Text style={styles.brandDot}>L</Text>
            <View>
              <Text style={styles.brandName}>LactFlow Pulse</Text>
              <Text style={styles.brandSub}>O pulso da produção leiteira</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.reportTitle}>Relatório de produção</Text>
            <Text style={styles.reportMeta}>{data.periodLabel}</Text>
            <Text style={styles.reportMeta}>Gerado em {generatedAt}</Text>
          </View>
        </View>

        {/* Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Resumo</Text>
          <View style={styles.summaryGrid}>
            <SummaryCard label="Lançamentos" value={fmtN(data.summary.entries)} />
            <SummaryCard label="Peças" value={fmtN(data.summary.pieces)} />
            <SummaryCard label="Peso embalado" value={fmtKg(data.summary.kg)} />
            <SummaryCard label="Operadores" value={fmtN(data.summary.operators)} />
          </View>
        </View>

        {/* Por produto */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Por produto</Text>
          {data.byProduct.length === 0 ? (
            <EmptyTable label="Nenhum lançamento no período." />
          ) : (
            <View style={styles.table}>
              <View style={styles.thead}>
                <Text style={[styles.th, { flex: 2.4 }]}>Produto</Text>
                <Text style={[styles.th, { flex: 0.8, textAlign: "right" }]}>Lanç.</Text>
                <Text style={[styles.th, { flex: 1, textAlign: "right" }]}>Peças</Text>
                <Text style={[styles.th, { flex: 1.3, textAlign: "right" }]}>Peso</Text>
                <Text style={[styles.th, { flex: 1.8, textAlign: "right" }]}>200/350/500g</Text>
              </View>
              {data.byProduct.map((p) => (
                <View key={p.slug} style={styles.tr}>
                  <Text style={[styles.td, { flex: 2.4 }]}>{p.name}</Text>
                  <Text style={[styles.td, { flex: 0.8, textAlign: "right" }]}>{fmtN(p.count)}</Text>
                  <Text style={[styles.td, { flex: 1, textAlign: "right" }]}>{p.pieces > 0 ? fmtN(p.pieces) : "—"}</Text>
                  <Text style={[styles.td, { flex: 1.3, textAlign: "right" }]}>{p.kg > 0 ? fmtKg(p.kg) : "—"}</Text>
                  <Text style={[styles.td, { flex: 1.8, textAlign: "right" }]}>
                    {p.type === "WEIGHT_PACKAGED"
                      ? `${p.packages200}/${p.packages350}/${p.packages500}`
                      : "—"}
                  </Text>
                </View>
              ))}
              <View style={styles.totals}>
                <Text style={[styles.totalsLabel, { flex: 2.4 }]}>Total</Text>
                <Text style={[styles.totalsValue, { flex: 0.8 }]}>{fmtN(data.summary.entries)}</Text>
                <Text style={[styles.totalsValue, { flex: 1 }]}>{fmtN(data.summary.pieces)}</Text>
                <Text style={[styles.totalsValue, { flex: 1.3 }]}>{fmtKg(data.summary.kg)}</Text>
                <Text style={[styles.totalsValue, { flex: 1.8 }]}>—</Text>
              </View>
            </View>
          )}
        </View>

        {/* Por operador */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Por operador</Text>
          {data.byOperator.length === 0 ? (
            <EmptyTable label="Nenhum operador registrou no período." />
          ) : (
            <View style={styles.table}>
              <View style={styles.thead}>
                <Text style={[styles.th, { flex: 2 }]}>Operador</Text>
                <Text style={[styles.th, { flex: 1, textAlign: "right" }]}>Lançamentos</Text>
                <Text style={[styles.th, { flex: 1, textAlign: "right" }]}>Peças</Text>
                <Text style={[styles.th, { flex: 1.3, textAlign: "right" }]}>Peso</Text>
              </View>
              {data.byOperator.map((o) => (
                <View key={o.name} style={styles.tr}>
                  <Text style={[styles.td, { flex: 2 }]}>{o.name}</Text>
                  <Text style={[styles.td, { flex: 1, textAlign: "right" }]}>{fmtN(o.count)}</Text>
                  <Text style={[styles.td, { flex: 1, textAlign: "right" }]}>{o.pieces > 0 ? fmtN(o.pieces) : "—"}</Text>
                  <Text style={[styles.td, { flex: 1.3, textAlign: "right" }]}>{o.kg > 0 ? fmtKg(o.kg) : "—"}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Por dia (weekly/monthly) */}
        {data.byDay && data.byDay.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Por dia</Text>
            <View style={styles.table}>
              <View style={styles.thead}>
                <Text style={[styles.th, { flex: 1.2 }]}>Dia</Text>
                <Text style={[styles.th, { flex: 1, textAlign: "right" }]}>Lançamentos</Text>
                <Text style={[styles.th, { flex: 1, textAlign: "right" }]}>Peças</Text>
                <Text style={[styles.th, { flex: 1.3, textAlign: "right" }]}>Peso</Text>
              </View>
              {data.byDay.map((d) => (
                <View key={d.date} style={styles.tr}>
                  <Text style={[styles.td, { flex: 1.2 }]}>{d.date}</Text>
                  <Text style={[styles.td, { flex: 1, textAlign: "right" }]}>{fmtN(d.count)}</Text>
                  <Text style={[styles.td, { flex: 1, textAlign: "right" }]}>{d.pieces > 0 ? fmtN(d.pieces) : "—"}</Text>
                  <Text style={[styles.td, { flex: 1.3, textAlign: "right" }]}>{d.kg > 0 ? fmtKg(d.kg) : "—"}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Por mês (annual) */}
        {data.byMonth && data.byMonth.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Por mês</Text>
            <View style={styles.table}>
              <View style={styles.thead}>
                <Text style={[styles.th, { flex: 1.2 }]}>Mês</Text>
                <Text style={[styles.th, { flex: 1, textAlign: "right" }]}>Lançamentos</Text>
                <Text style={[styles.th, { flex: 1, textAlign: "right" }]}>Peças</Text>
                <Text style={[styles.th, { flex: 1.3, textAlign: "right" }]}>Peso</Text>
              </View>
              {data.byMonth.map((m) => (
                <View key={m.month} style={styles.tr}>
                  <Text style={[styles.td, { flex: 1.2 }]}>{m.month}</Text>
                  <Text style={[styles.td, { flex: 1, textAlign: "right" }]}>{fmtN(m.count)}</Text>
                  <Text style={[styles.td, { flex: 1, textAlign: "right" }]}>{m.pieces > 0 ? fmtN(m.pieces) : "—"}</Text>
                  <Text style={[styles.td, { flex: 1.3, textAlign: "right" }]}>{m.kg > 0 ? fmtKg(m.kg) : "—"}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text>LactFlow Pulse · {data.periodLabel}</Text>
          <Text render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

function EmptyTable({ label }: { label: string }) {
  return (
    <View style={[styles.table, { padding: 18, alignItems: "center" }]}>
      <Text style={{ fontSize: 9, color: COLOR.mute }}>{label}</Text>
    </View>
  );
}
