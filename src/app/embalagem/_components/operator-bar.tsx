"use client";

import { useState } from "react";
import { User, Check, Pencil } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useOperator } from "./operator-provider";

export function OperatorBar() {
  const { operator, setOperator, ready } = useOperator();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  if (!ready) {
    return <div className="h-14 w-full animate-pulse rounded-xl bg-muted" />;
  }

  if (!operator || editing) {
    return (
      <form
        className="flex w-full items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const name = draft.trim();
          if (!name) return;
          setOperator(name);
          setEditing(false);
          setDraft("");
        }}
      >
        <div className="relative flex-1">
          <User className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            autoFocus
            placeholder="Seu nome (operador)"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="h-14 pl-11 text-base"
          />
        </div>
        <Button type="submit" size="lg" className="h-14 px-5">
          <Check className="h-5 w-5" />
        </Button>
      </form>
    );
  }

  return (
    <div className="flex items-center justify-between rounded-xl border bg-card px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
          <User className="h-5 w-5" />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-xs uppercase tracking-wide text-muted-foreground">Operador</span>
          <span className="font-semibold">{operator}</span>
        </div>
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          setDraft(operator);
          setEditing(true);
        }}
      >
        <Pencil className="mr-1 h-4 w-4" />
        Trocar
      </Button>
    </div>
  );
}
