import Link from "next/link";
import { ArrowLeft, LayoutDashboard } from "lucide-react";
import { requireOperator } from "@/lib/auth/operator";
import { SessionBar } from "./_components/session-bar";

export const dynamic = "force-dynamic";

export default async function Page() {
  const session = await requireOperator();
  return (
    <main className="min-h-screen bg-muted/30 pb-16">
      <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Início</span>
          </Link>
          <div className="flex flex-col text-center leading-none">
            <span className="inline-flex items-center justify-center gap-1 text-[10px] uppercase tracking-widest text-muted-foreground">
              <span className="font-semibold text-foreground">LactFlow</span>
              <span className="font-light text-emerald-500">Pulse</span>
            </span>
            <span className="mt-0.5 text-sm font-bold sm:text-base">Embalagem</span>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <LayoutDashboard className="h-4 w-4" />
            <span className="hidden sm:inline">Painel</span>
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-8">
        <SessionBar operator={{ name: session.name, role: session.role }} />

        <div
          style={{
            background: "black",
            color: "lime",
            minHeight: "40vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 24,
            fontFamily: "monospace",
            gap: 12,
            borderRadius: 12,
          }}
        >
          <div>EMBALAGEM OK · step 3 (SessionBar)</div>
        </div>
      </div>
    </main>
  );
}
