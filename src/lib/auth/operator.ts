import "server-only";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { logEvent } from "@/lib/audit";
import {
  createSessionToken,
  setSessionCookie,
  clearSessionCookie,
  readSession,
  type SessionPayload,
} from "./session";
import { canManageOperators } from "./permissions";
import {
  checkRateLimit,
  recordFailure,
  resetRateLimit,
} from "./rate-limit";
import type { Role } from "./session-core";

export type OperatorPublic = {
  id: string;
  name: string;
  role: Role;
};

// ─── Sessão / contexto atual ────────────────────────────────────────────────

const lastSeenThrottle = new Map<string, number>();
const LAST_SEEN_THROTTLE_MS = 60_000;

/**
 * Retorna o operador da sessão atual.
 * - Valida HMAC do cookie (já feito por readSession)
 * - Confere existência, ativo e sessionVersion contra o banco
 * - Atualiza lastSeenAt (throttled a 60s) sem bloquear a resposta
 * - Se algo invalida → limpa cookie e retorna null
 */
export async function getCurrentOperator(): Promise<SessionPayload | null> {
  const s = await readSession();
  if (!s) return null;

  const op = await db.operator.findUnique({
    where: { id: s.operatorId },
    select: { id: true, name: true, role: true, active: true, sessionVersion: true },
  });

  if (!op || !op.active || op.sessionVersion !== s.v) {
    await clearSessionCookie();
    return null;
  }

  // Throttle do lastSeenAt — não esperamos o write
  const now = Date.now();
  const last = lastSeenThrottle.get(op.id) ?? 0;
  if (now - last > LAST_SEEN_THROTTLE_MS) {
    lastSeenThrottle.set(op.id, now);
    db.operator
      .update({ where: { id: op.id }, data: { lastSeenAt: new Date() } })
      .catch((err) => console.error("[lastSeen]", err));
  }

  // Devolve sempre o role/name atualizado (vinda do DB) para refletir
  // edições recentes ainda na mesma sessão.
  return {
    operatorId: op.id,
    name: op.name,
    role: op.role as Role,
    v: op.sessionVersion,
    iat: s.iat,
  };
}

export async function requireOperator(): Promise<SessionPayload> {
  const s = await getCurrentOperator();
  if (!s) redirect("/login");
  return s;
}

export async function requireRole(
  ...roles: Role[]
): Promise<SessionPayload> {
  const s = await requireOperator();
  if (!roles.includes(s.role)) redirect("/dashboard");
  return s;
}

// ─── Listagens ──────────────────────────────────────────────────────────────

export async function listOperators(): Promise<OperatorPublic[]> {
  const ops = await db.operator.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, role: true },
  });
  return ops as OperatorPublic[];
}

// ─── Login / Logout ─────────────────────────────────────────────────────────

export type LoginResult =
  | { ok: true; operator: OperatorPublic }
  | { ok: false; error: string; retryAfterSec?: number };

export async function loginWithPin(operatorId: string, pin: string): Promise<LoginResult> {
  if (!/^\d{4}$/.test(pin)) {
    return { ok: false, error: "O PIN precisa ter 4 dígitos." };
  }

  const ip = await readIp();
  const rateKey = `${operatorId}:${ip ?? "unknown"}`;
  console.log("[auth] login attempt", { operatorId, ip });

  // Pre-check rate limit
  const pre = checkRateLimit(rateKey);
  if (!pre.allowed) {
    await logEvent({
      type: "LOGIN_RATE_LIMITED",
      operatorId,
      ip,
      payload: { failures: pre.failures, retryAfterSec: pre.retryAfterSec ?? null },
    });
    return {
      ok: false,
      error: `Muitas tentativas. Aguarde ${pre.retryAfterSec ?? 0}s.`,
      retryAfterSec: pre.retryAfterSec,
    };
  }

  const op = await db.operator.findUnique({ where: { id: operatorId } });
  if (!op || !op.active) {
    recordFailure(rateKey);
    return { ok: false, error: "Operador não encontrado." };
  }

  const valid = await bcrypt.compare(pin, op.pinHash);

  if (!valid) {
    const after = recordFailure(rateKey);
    await logEvent({
      type: "LOGIN_FAILED",
      operatorId: op.id,
      actor: op.name,
      ip,
      payload: { failures: after.failures },
    });
    if (after.retryAfterSec) {
      return {
        ok: false,
        error: `PIN incorreto. Aguarde ${after.retryAfterSec}s antes de tentar novamente.`,
        retryAfterSec: after.retryAfterSec,
      };
    }
    return { ok: false, error: "PIN incorreto." };
  }

  // Sucesso: zera rate limit, atualiza lastSeenAt, cria token
  resetRateLimit(rateKey);
  await db.operator.update({
    where: { id: op.id },
    data: { lastSeenAt: new Date() },
  });

  const token = await createSessionToken({
    operatorId: op.id,
    name: op.name,
    role: op.role as Role,
    v: op.sessionVersion,
  });
  await setSessionCookie(token);
  await logEvent({ type: "LOGIN", operatorId: op.id, actor: op.name, ip });
  console.log("[auth] login success", {
    operatorId: op.id,
    name: op.name,
    role: op.role,
    cookieSecure: process.env.SESSION_COOKIE_SECURE === "1",
  });

  return { ok: true, operator: { id: op.id, name: op.name, role: op.role as Role } };
}

export async function logout(): Promise<void> {
  const s = await readSession();
  if (s) {
    await logEvent({ type: "LOGOUT", operatorId: s.operatorId, actor: s.name });
  }
  await clearSessionCookie();
}

// ─── CRUD de operadores (ADMIN) ─────────────────────────────────────────────

type ActionOk<T = unknown> = { ok: true; data: T };
type ActionErr = { ok: false; error: string };
export type ActionResult<T = unknown> = ActionOk<T> | ActionErr;

async function requireAdmin(): Promise<SessionPayload | ActionErr> {
  const s = await getCurrentOperator();
  if (!s) return { ok: false, error: "Sessão expirada." };
  if (!canManageOperators(s.role)) return { ok: false, error: "Sem permissão." };
  return s;
}

export type CreateOperatorInput = {
  name: string;
  pin: string;
  role: Exclude<Role, "VIEWER">;
};

export async function createOperator(input: CreateOperatorInput): Promise<ActionResult<{ id: string }>> {
  const auth = await requireAdmin();
  if ("error" in auth) return auth;

  const name = input.name.trim();
  if (!name) return { ok: false, error: "Informe o nome." };
  if (!/^\d{4}$/.test(input.pin)) return { ok: false, error: "O PIN precisa ter 4 dígitos." };

  const exists = await db.operator.findUnique({ where: { name }, select: { id: true } });
  if (exists) return { ok: false, error: "Já existe um operador com esse nome." };

  const pinHash = await bcrypt.hash(input.pin, 10);
  const op = await db.operator.create({
    data: {
      name,
      pinHash,
      role: input.role,
      createdById: auth.operatorId,
      updatedById: auth.operatorId,
    },
    select: { id: true, name: true, role: true },
  });

  await logEvent({
    type: "OPERATOR_CREATED",
    operatorId: op.id,
    actor: auth.name,
    payload: { name: op.name, role: op.role },
  });
  revalidatePath("/dashboard/operadores");
  revalidatePath("/login");
  return { ok: true, data: { id: op.id } };
}

export type UpdateOperatorInput = {
  id: string;
  name?: string;
  role?: Exclude<Role, "VIEWER">;
};

export async function updateOperator(input: UpdateOperatorInput): Promise<ActionResult> {
  const auth = await requireAdmin();
  if ("error" in auth) return auth;

  const data: { name?: string; role?: Role; updatedById?: string } = {};
  if (input.name !== undefined) {
    const name = input.name.trim();
    if (!name) return { ok: false, error: "Nome inválido." };
    data.name = name;
  }
  if (input.role !== undefined) {
    if (auth.operatorId === input.id && input.role !== "ADMIN") {
      return { ok: false, error: "Você não pode rebaixar o próprio perfil ADMIN." };
    }
    data.role = input.role;
  }
  data.updatedById = auth.operatorId;

  try {
    const op = await db.operator.update({
      where: { id: input.id },
      data,
      select: { id: true, name: true, role: true },
    });
    await logEvent({
      type: "OPERATOR_UPDATED",
      operatorId: op.id,
      actor: auth.name,
      payload: { changes: input },
    });
    revalidatePath("/dashboard/operadores");
    return { ok: true, data: null };
  } catch (err) {
    if (isPrismaUnique(err)) return { ok: false, error: "Nome já em uso." };
    console.error("[updateOperator]", err);
    return { ok: false, error: "Falha ao atualizar." };
  }
}

export async function deactivateOperator(id: string): Promise<ActionResult> {
  const auth = await requireAdmin();
  if ("error" in auth) return auth;
  if (auth.operatorId === id) return { ok: false, error: "Você não pode desativar a si mesmo." };

  const op = await db.operator.update({
    where: { id },
    data: {
      active: false,
      deactivatedAt: new Date(),
      deactivatedById: auth.operatorId,
      sessionVersion: { increment: 1 },  // revoga sessões ativas
    },
    select: { id: true, name: true },
  });
  await logEvent({
    type: "OPERATOR_DEACTIVATED",
    operatorId: op.id,
    actor: auth.name,
  });
  revalidatePath("/dashboard/operadores");
  revalidatePath("/login");
  return { ok: true, data: null };
}

export async function reactivateOperator(id: string): Promise<ActionResult> {
  const auth = await requireAdmin();
  if ("error" in auth) return auth;

  const op = await db.operator.update({
    where: { id },
    data: {
      active: true,
      deactivatedAt: null,
      deactivatedById: null,
      updatedById: auth.operatorId,
    },
    select: { id: true, name: true },
  });
  await logEvent({
    type: "OPERATOR_REACTIVATED",
    operatorId: op.id,
    actor: auth.name,
  });
  revalidatePath("/dashboard/operadores");
  revalidatePath("/login");
  return { ok: true, data: null };
}

/** Gera novo PIN aleatório de 4 dígitos. Retorna em texto — exibir UMA vez. */
export async function resetOperatorPin(id: string): Promise<ActionResult<{ pin: string }>> {
  const auth = await requireAdmin();
  if ("error" in auth) return auth;

  const pin = generatePin();
  const pinHash = await bcrypt.hash(pin, 10);
  const op = await db.operator.update({
    where: { id },
    data: {
      pinHash,
      updatedById: auth.operatorId,
      sessionVersion: { increment: 1 },  // revoga sessões anteriores
    },
    select: { id: true, name: true },
  });
  await logEvent({
    type: "OPERATOR_PIN_RESET",
    operatorId: op.id,
    actor: auth.name,
  });
  revalidatePath("/dashboard/operadores");
  return { ok: true, data: { pin } };
}

export async function revokeOperatorSessions(id: string): Promise<ActionResult> {
  const auth = await requireAdmin();
  if ("error" in auth) return auth;

  const op = await db.operator.update({
    where: { id },
    data: { sessionVersion: { increment: 1 } },
    select: { id: true, name: true },
  });
  await logEvent({
    type: "OPERATOR_SESSIONS_REVOKED",
    operatorId: op.id,
    actor: auth.name,
  });
  revalidatePath("/dashboard/operadores");
  return { ok: true, data: null };
}

// ─── helpers ────────────────────────────────────────────────────────────────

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

function generatePin(): string {
  // 4 dígitos uniformemente aleatórios (sem viés de Math.random — usamos crypto)
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(arr[0]! % 10000).padStart(4, "0");
}

function isPrismaUnique(e: unknown): boolean {
  if (typeof e !== "object" || e === null) return false;
  return (e as { code?: string }).code === "P2002";
}

// Backwards-compat para outros call-sites
export { createOperator as createOperatorBase };
