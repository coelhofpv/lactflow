"use client";

import { useTransition } from "react";
import { Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteEntry } from "../actions";

export function DeleteEntryButton({ id, label }: { id: string; label: string }) {
  const [pending, startTransition] = useTransition();

  const onClick = () => {
    if (!confirm(`Desfazer lançamento de "${label}"?`)) return;
    startTransition(async () => {
      const res = await deleteEntry(id);
      if (res.ok) toast.success("Lançamento removido");
      else toast.error(res.error);
    });
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={onClick}
      disabled={pending}
      aria-label={`Desfazer ${label}`}
      className="text-muted-foreground hover:text-destructive"
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
    </Button>
  );
}
