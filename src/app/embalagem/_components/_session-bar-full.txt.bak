"use client";

import { useTransition } from "react";
import { LogOut, ShieldCheck, User } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { logoutAction } from "@/app/login/actions";

type Props = {
  operator: { name: string; role: string };
};

export function SessionBar({ operator }: Props) {
  const [pending, start] = useTransition();
  const initial = operator.name.charAt(0).toUpperCase();
  const isAdmin = operator.role === "ADMIN";

  const handleLogout = () => {
    start(async () => {
      try {
        await logoutAction();
      } catch {
        toast.error("Erro ao sair");
      }
    });
  };

  return (
    <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 text-base font-semibold text-primary">
          {initial}
        </div>
        <div className="flex flex-col leading-tight">
          <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-muted-foreground">
            {isAdmin ? <ShieldCheck className="h-3 w-3 text-emerald-500" /> : <User className="h-3 w-3" />}
            Operador {isAdmin && "ADMIN"}
          </span>
          <span className="font-semibold">{operator.name}</span>
        </div>
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={handleLogout}
        disabled={pending}
        className="text-muted-foreground hover:text-destructive"
      >
        <LogOut className="mr-1 h-4 w-4" />
        Sair
      </Button>
    </div>
  );
}
