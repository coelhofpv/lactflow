import { NextRequest, NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { getReportData } from "@/lib/reports/queries";
import { ReportPdfDocument } from "@/lib/reports/pdf-document";
import { buildReportFilename, buildReportXlsx } from "@/lib/reports/xlsx";
import type { ReportFormat, ReportPeriod } from "@/lib/reports/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VALID_PERIODS: ReportPeriod[] = ["daily", "weekly", "monthly", "annual"];
const VALID_FORMATS: ReportFormat[] = ["pdf", "xlsx"];

export async function GET(req: NextRequest) {
  const period = (req.nextUrl.searchParams.get("period") ?? "daily") as ReportPeriod;
  const format = (req.nextUrl.searchParams.get("format") ?? "pdf") as ReportFormat;

  if (!VALID_PERIODS.includes(period)) {
    return NextResponse.json({ error: "period inválido" }, { status: 400 });
  }
  if (!VALID_FORMATS.includes(format)) {
    return NextResponse.json({ error: "format inválido" }, { status: 400 });
  }

  try {
    const data = await getReportData(period);
    const filename = buildReportFilename(data, format);

    if (format === "pdf") {
      const buffer = await renderToBuffer(<ReportPdfDocument data={data} />);
      return new NextResponse(new Uint8Array(buffer), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Cache-Control": "no-store",
        },
      });
    }

    // xlsx
    const buffer = buildReportXlsx(data);
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[/api/reports]", err);
    return NextResponse.json({ error: "Falha ao gerar relatório" }, { status: 500 });
  }
}
