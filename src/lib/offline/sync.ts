/**
 * Engine de sincronização.
 * Lê a fila local, tenta criar cada lançamento via Server Action e remove
 * em sucesso (ou marca erro pra retry futuro). Backoff exponencial.
 */
import { createEntry } from "@/app/embalagem/actions";
import {
  listPending,
  removeEntry,
  updateEntry,
  type PendingEntry,
} from "./queue";

const MAX_ATTEMPTS = 6; // ~1+2+4+8+16+32 = 63s entre attempts no pior caso
let inFlight = false;
const SYNC_EVENT = "lactflow:sync";

export type SyncResult = {
  attempted: number;
  succeeded: number;
  failed: number;
  remaining: number;
  sessionExpired: boolean;
};

/**
 * Tenta drenar a fila inteira.
 * Concorrência 1 (sequencial) pra evitar tempestade em rede ruim.
 * Retorna estatísticas. Emite evento `lactflow:sync` ao terminar.
 */
export async function syncQueue(): Promise<SyncResult> {
  if (inFlight) {
    return { attempted: 0, succeeded: 0, failed: 0, remaining: await currentRemaining(), sessionExpired: false };
  }
  inFlight = true;

  let succeeded = 0;
  let failed = 0;
  let attempted = 0;
  let sessionExpired = false;

  try {
    const items = await listPending();
    for (const item of items) {
      if (item.attempts >= MAX_ATTEMPTS) continue;
      attempted++;
      await updateEntry(item.clientId, { status: "syncing" });

      const result = await trySend(item);
      if (result.ok) {
        await removeEntry(item.clientId);
        succeeded++;
      } else {
        if (result.sessionExpired) {
          sessionExpired = true;
          // Volta para pending (não conta tentativa — usuário precisa relogar)
          await updateEntry(item.clientId, { status: "pending", lastError: "Sessão expirada" });
          // Aborta o restante — sem sessão nada vai sincronizar
          failed++;
          break;
        }
        const newAttempts = item.attempts + 1;
        await updateEntry(item.clientId, {
          status: newAttempts >= MAX_ATTEMPTS ? "error" : "pending",
          attempts: newAttempts,
        });
        failed++;
      }
    }
  } finally {
    inFlight = false;
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(SYNC_EVENT));
    }
  }

  return {
    attempted,
    succeeded,
    failed,
    remaining: await currentRemaining(),
    sessionExpired,
  };
}

type SendResult = { ok: true } | { ok: false; sessionExpired: boolean };

async function trySend(item: PendingEntry): Promise<SendResult> {
  try {
    let payload: Parameters<typeof createEntry>[0];

    switch (item.type) {
      case "PIECE":
        if (!item.quantity || item.quantity <= 0) return { ok: false, sessionExpired: false };
        payload = {
          productSlug: item.productSlug,
          type: "PIECE",
          quantity: item.quantity,
          clientId: item.clientId,
        };
        break;
      case "WEIGHT":
        if (!item.weightKg || item.weightKg <= 0) return { ok: false, sessionExpired: false };
        payload = {
          productSlug: item.productSlug,
          type: "WEIGHT",
          weightKg: item.weightKg,
          clientId: item.clientId,
        };
        break;
      case "WEIGHT_PACKAGED":
        if (!item.packageSize || !item.quantity) return { ok: false, sessionExpired: false };
        payload = {
          productSlug: item.productSlug,
          type: "WEIGHT_PACKAGED",
          packageSize: item.packageSize,
          packageQty: item.quantity,
          clientId: item.clientId,
        };
        break;
    }

    const res = await createEntry(payload);
    if (!res.ok) {
      const sessionExpired = /sess[ãa]o expirad/i.test(res.error);
      // erros de validação / produto inválido → não vale retry indefinido
      const fatal = !sessionExpired && /inv[áa]lid|desconhec/i.test(res.error);
      await updateEntry(item.clientId, {
        lastError: res.error,
        attempts: fatal ? MAX_ATTEMPTS : item.attempts,
      });
      return { ok: false, sessionExpired };
    }
    return { ok: true };
  } catch (err) {
    await updateEntry(item.clientId, {
      lastError: err instanceof Error ? err.message : String(err),
    });
    return { ok: false, sessionExpired: false };
  }
}

async function currentRemaining(): Promise<number> {
  const items = await listPending();
  return items.length;
}

export { SYNC_EVENT };
