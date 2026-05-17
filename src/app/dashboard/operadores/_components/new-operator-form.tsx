"use client";

import { useState, useTransition } from "react";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createOperatorAction } from "../actions";

type Role = "ADMIN" | "OPERATOR" | "VIEWER";

export function NewOperatorForm() {
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [role, setRole] = useState<Role>("OPERATOR");
  const [pending, start] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Informe o nome");
    if (!/^\d{4}$/.test(pin)) return toast.error("PIN precisa ter 4 dígitos numéricos");

    start(async () => {
      const res = await createOperatorAction({ name: name.trim(), pin, role });
      if (res.ok) {
        toast.success(`${name} criado`, { description: `PIN: ${pin}` });
        setName("");
        setPin("");
        setRole("OPERATOR");
      } else {
        toast.error(res.error);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-border bg-card p-5">
      <div className="flex items-center gap-2">
        <Plus className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold">Novo operador</h3>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_auto_auto_auto]">
        <div>
          <Label htmlFor="op-name" className="mb-1.5 block text-xs">Nome</Label>
          <Input
            id="op-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="João Silva"
            disabled={pending}
            className="h-11"
            maxLength={60}
          />
        </div>
        <div>
          <Label htmlFor="op-pin" className="mb-1.5 block text-xs">PIN (4 dígitos)</Label>
          <Input
            id="op-pin"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
            placeholder="0000"
            disabled={pending}
            inputMode="numeric"
            maxLength={4}
            className="h-11 w-28 text-center text-lg tabular-nums tracking-widest"
          />
        </div>
        <div>
          <Label htmlFor="op-role" className="mb-1.5 block text-xs">Função</Label>
          <select
            id="op-role"
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            disabled={pending}
            className="h-11 rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="OPERATOR">Operador</option>
            <option value="ADMIN">Admin</option>
            <option value="VIEWER">Visualizador</option>
          </select>
        </div>
        <div className="flex items-end">
          <Button type="submit" size="lg" className="h-11 gap-2" disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Criar
          </Button>
        </div>
      </div>
    </form>
  );
}
