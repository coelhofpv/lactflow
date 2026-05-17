import "server-only";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { logEvent } from "@/lib/audit";
import {
  createSessionToken,
  setSessionCookie,
  clearSessionCookie,
  readSession,
  type SessionPayload,
} from "./session";

export type OperatorPublic = {
  id: string;
  name: string;
  role: "ADMIN" | "OPERATOR" | "VIEWER";
};

export async function getCurrentOperator(): Promise<SessionPayload | null> {
  return readSession();
}

export async function requireOperator(): Promise<SessionPayload> {
  const s = await readSession();
  if (!s) redirect("/login");
  return s;
}

export async function listOperators(): Promise<OperatorPublic[]> {
  const ops = await db.operator.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, role: true },
  });
  return ops;
}

// ─── Login / Logout ──────────────────────────────────────────────────────────

export type LoginResult =
  | { ok: true; operator: OperatorPublic }
  | { ok: false; error: string };

export async function loginWithPin(operatorId: string, pin: string): Promise<LoginResult> {
  if (!/^\d{4}$/.test(pin)) {
    return { ok: false, error: "O PIN precisa ter 4 dígitos." };
  }

  const op = await db.operator.findUnique({ where: { id: operatorId } });
  if (!op || !op.active) {
    return { ok: false, error: "Operador não encontrado." };
  }

  const valid = await bcrypt.compare(pin, op.pinHash);
  const ip = await readIp();

  if (!valid) {
    await logEvent({
      type: "LOGIN_FAILED",
      operatorId: op.id,
      actor: op.name,
      ip,
    });
    return { ok: false, error: "PIN incorreto." };
  }

  const token = await createSessionToken({
    operatorId: op.id,
    name: op.name,
    role: op.role,
  });
  await setSessionCookie(token);
  await logEvent({ type: "LOGIN", operatorId: op.id, actor: op.name, ip });

  return { ok: true, operator: { id: op.id, name: op.name, role: op.role } };
}

export async function logout(): Promise<void> {
  const s = await readSession();
  if (s) {
    await logEvent({ type: "LOGOUT", operatorId: s.operatorId, actor: s.name });
  }
  await clearSessionCookie();
}

// ─── Criação de operador ─────────────────────────────────────────────────────

export async function createOperator(input: {
  name: string;
  pin: string;
  role?: "ADMIN" | "OPERATOR" | "VIEWER";
}): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const name = input.name.trim();
  if (!name) return { ok: false, error: "Informe o nome." };
  if (!/^\d{4}$/.test(input.pin)) {
    return { ok: false, error: "O PIN precisa ter 4 dígitos." };
  }

  const exists = await db.operator.findUnique({ where: { name } });
  if (exists) return { ok: false, error: "Já existe um operador com esse nome." };

  const pinHash = await bcrypt.hash(input.pin, 10);
  const op = await db.operator.create({
    data: { name, pinHash, role: input.role ?? "OPERATOR" },
    select: { id: true, name: true },
  });

  await logEvent({
    type: "OPERATOR_CREATED",
    operatorId: op.id,
    actor: op.name,
  });
  return { ok: true, id: op.id };
}

// ─── helpers ─────────────────────────────────────────────────────────────────

async function readIp(): Promise<string | null> {
  try {
    const h = await headers();
    return (
      h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      h.get("x-real-ip") ??
      null
    );
  } catch {
    return null;
  }
}
