/**
 * Fila offline de lançamentos.
 * IndexedDB via `idb` — armazena lançamentos criados sem rede e
 * os reenvia quando a conexão volta. Idempotência garantida pelo
 * `clientId` (nanoid) presente em cada item.
 */
import { openDB, type DBSchema, type IDBPDatabase } from "idb";

export type PendingType = "PIECE" | "WEIGHT" | "WEIGHT_PACKAGED";

export type PendingEntry = {
  clientId: string;            // nanoid — chave primária
  productSlug: string;
  productName: string;         // snapshot pra exibir na fila
  type: PendingType;
  quantity: number | null;
  weightKg: number | null;
  packageSize: number | null;
  operator: string;            // snapshot do operador no momento
  createdAt: number;           // Date.now()
  attempts: number;
  lastError?: string;
  status: "pending" | "syncing" | "error";
};

interface LactFlowDB extends DBSchema {
  pending_entries: {
    key: string;
    value: PendingEntry;
    indexes: { "by-createdAt": number };
  };
}

const DB_NAME = "lactflow";
const DB_VERSION = 1;
const STORE = "pending_entries";

let dbPromise: Promise<IDBPDatabase<LactFlowDB>> | null = null;

function getDb() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("IndexedDB indisponível no servidor"));
  }
  if (!dbPromise) {
    dbPromise = openDB<LactFlowDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE)) {
          const store = db.createObjectStore(STORE, { keyPath: "clientId" });
          store.createIndex("by-createdAt", "createdAt");
        }
      },
    });
  }
  return dbPromise;
}

// ─── API ─────────────────────────────────────────────────────────────────────

export async function enqueueEntry(entry: PendingEntry): Promise<void> {
  const db = await getDb();
  await db.put(STORE, entry);
}

export async function listPending(): Promise<PendingEntry[]> {
  const db = await getDb();
  return db.getAllFromIndex(STORE, "by-createdAt");
}

export async function countPending(): Promise<number> {
  const db = await getDb();
  return db.count(STORE);
}

export async function updateEntry(
  clientId: string,
  patch: Partial<PendingEntry>
): Promise<void> {
  const db = await getDb();
  const cur = await db.get(STORE, clientId);
  if (!cur) return;
  await db.put(STORE, { ...cur, ...patch });
}

export async function removeEntry(clientId: string): Promise<void> {
  const db = await getDb();
  await db.delete(STORE, clientId);
}

export async function clearAll(): Promise<void> {
  const db = await getDb();
  await db.clear(STORE);
}
