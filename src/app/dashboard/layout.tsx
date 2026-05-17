import { requireOperator } from "@/lib/auth/operator";
import { Sidebar } from "./_components/sidebar";
import { BottomNav } from "./_components/bottom-nav";
import { DashboardHeader } from "./_components/header";
import { MobileFab } from "./_components/fab";
import { RealtimeRefresher } from "./_components/realtime-refresher";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireOperator();

  return (
    <div className="relative flex min-h-screen bg-background">
      <Sidebar operatorName={session.name} />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader operatorName={session.name} />
        <main className="flex-1 pb-24 md:pb-8">{children}</main>
      </div>
      <BottomNav />
      <MobileFab />
      <RealtimeRefresher currentOperator={session.name} />
    </div>
  );
}
