"use client";

import { useState } from "react";
import { Calendar, Download, FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { MotionCard } from "../../_components/motion-card";
import { Button } from "@/components/ui/button";
import type { ReportPeriod } from "@/lib/reports/types";

type Props = {
  period: ReportPeriod;
  title: string;
  description: string;
  hint: string;
  accent: string;
  delay?: number;
};

export function ReportCard({ period, title, description, hint, accent: _accent, delay = 0 }: Props) {
  void _accent;
  const [busy, setBusy] = useState<"pdf" | "xlsx" | null>(null);

  const download = async (format: "pdf" | "xlsx") => {
    setBusy(format);
    try {
      const res = await fetch(`/api/reports?period=${period}&format=${format}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        const msg = await res.text().catch(() => "");
        throw new Error(msg || `HTTP ${res.status}`);
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const fname = pickFilenameFromHeaders(res.headers) ?? `lactflow-${period}.${format}`;

      const a = document.createElement("a");
      a.href = url;
      a.download = fname;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      toast.success(`${format.toUpperCase()} gerado`, { description: fname });
    } catch (err) {
      console.error(err);
      toast.error("Falha ao gerar relatório", {
        description: err instanceof Error ? err.message : "Tente novamente.",
      });
    } finally {
      setBusy(null);
    }
  };

  return (
    <MotionCard delay={delay} className="overflow-hidden">
      <div className="bg-emerald-600 p-5 text-white">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-white/85">
          <Calendar className="h-3.5 w-3.5" />
          {title}
        </div>
        <h3 className="mt-3 text-2xl font-semibold tracking-tight">{description}</h3>
        <p className="mt-1 text-sm text-white/80">{hint}</p>
      </div>

      <div className="flex flex-col gap-2 p-4 sm:flex-row">
        <Button
          type="button"
          variant="default"
          size="lg"
          className="h-11 flex-1 gap-2 text-sm font-semibold"
          disabled={busy !== null}
          onClick={() => download("pdf")}
        >
          {busy === "pdf" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
          {busy === "pdf" ? "Gerando..." : "Baixar PDF"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-11 flex-1 gap-2 text-sm font-semibold"
          disabled={busy !== null}
          onClick={() => download("xlsx")}
        >
          {busy === "xlsx" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <FileSpreadsheet className="h-4 w-4" />
          )}
          {busy === "xlsx" ? "Gerando..." : "Excel"}
        </Button>
      </div>

      <div className="border-t border-border bg-secondary/30 px-4 py-2.5 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Download className="h-3 w-3" />
          Arquivo baixado direto no seu dispositivo
        </span>
      </div>
    </MotionCard>
  );
}

function pickFilenameFromHeaders(headers: Headers): string | null {
  const cd = headers.get("Content-Disposition");
  if (!cd) return null;
  const match = /filename="?([^"]+)"?/i.exec(cd);
  return match?.[1] ?? null;
}
