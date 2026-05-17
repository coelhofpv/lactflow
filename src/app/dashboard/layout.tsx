import { Sidebar } from "./_components/sidebar";
import { BottomNav } from "./_components/bottom-nav";
import { DashboardHeader } from "./_components/header";
import { MobileFab } from "./_components/fab";
import { RealtimeRefresher } from "./_components/realtime-refresher";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader />
        <main className="flex-1 pb-24 md:pb-8">{children}</main>
      </div>
      <BottomNav />
      <MobileFab />
      <RealtimeRefresher />
    </div>
  );
}
