"use client";

type Props = { operator: { name: string; role: string } };

export function SessionBar({ operator }: Props) {
  const initial = operator.name.charAt(0).toUpperCase();
  const isAdmin = operator.role === "ADMIN";

  return (
    <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20 text-base font-semibold text-white">
          {initial}
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-[10px] uppercase tracking-wide text-white/60">
            Operador {isAdmin && "ADMIN"}
          </span>
          <span className="font-semibold text-white">{operator.name}</span>
        </div>
      </div>
      <button
        type="button"
        className="rounded-md border border-white/10 bg-black px-3 py-1.5 text-sm font-medium text-white/70 hover:text-rose-400"
      >
        Sair
      </button>
    </div>
  );
}
