import Link from "next/link";
import { redirect } from "next/navigation";
import { listOperators, getCurrentOperator } from "@/lib/auth/operator";
import { PulseLogo, BRAND_TAGLINE } from "@/components/pulse-logo";
import { LoginScreen } from "./_components/login-screen";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const current = await getCurrentOperator();
  if (current) redirect(params.next ?? "/embalagem");

  const operators = await listOperators();

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* fundo industrial: grade + glow emerald */}
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-30" aria-hidden />
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl"
        aria-hidden
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-md flex-col px-5 py-8 sm:py-12">
        <Link href="/" className="mb-8 self-center" aria-label="LactFlow Pulse · início">
          <PulseLogo variant="stacked" size="lg" showTagline />
        </Link>

        <div className="flex-1 rounded-3xl border border-border bg-card/60 p-5 shadow-xl shadow-emerald-500/5 backdrop-blur-sm sm:p-6">
          <LoginScreen operators={operators} />
        </div>

        <p className="mt-6 text-center text-[11px] text-muted-foreground">
          Acesso restrito · {BRAND_TAGLINE}
        </p>
      </div>
    </div>
  );
}
