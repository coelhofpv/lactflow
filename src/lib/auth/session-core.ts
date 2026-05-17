/**
 * Sessão de operador — código edge-safe (Web Crypto puro).
 * NÃO importar nada do "next/headers" ou "server-only" aqui.
 * Usado pelo middleware (edge) e pelo wrapper server-only (session.ts).
 *
 * Validação de `v` (sessionVersion) acontece server-side em
 * getCurrentOperator (requer DB) — não no middleware.
 */

const TTL_DAYS = 14;
const TTL_MS = TTL_DAYS * 24 * 60 * 60 * 1000;

export type Role = "ADMIN" | "SUPERVISOR" | "OPERATOR" | "VIEWER";

export type SessionPayload = {
  operatorId: string;
  name: string;
  role: Role;
  v: number;     // sessionVersion (para revogação remota)
  iat: number;
};

function b64url(buf: Uint8Array): string {
  let s = "";
  for (let i = 0; i < buf.length; i++) s += String.fromCharCode(buf[i]!);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlEncodeString(input: string): string {
  return b64url(new TextEncoder().encode(input));
}

function b64urlDecodeToString(input: string): string {
  const pad = input.length % 4 === 0 ? "" : "=".repeat(4 - (input.length % 4));
  const b64 = input.replace(/-/g, "+").replace(/_/g, "/") + pad;
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

async function hmacSign(data: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return b64url(new Uint8Array(sig));
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function createSessionToken(
  payload: Omit<SessionPayload, "iat">,
  secret: string
): Promise<string> {
  const full: SessionPayload = { ...payload, iat: Date.now() };
  const data = b64urlEncodeString(JSON.stringify(full));
  const sig = await hmacSign(data, secret);
  return `${data}.${sig}`;
}

export async function verifySessionToken(
  token: string,
  secret: string
): Promise<SessionPayload | null> {
  if (!token || !secret) return null;
  const dot = token.indexOf(".");
  if (dot < 0) return null;
  const data = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!data || !sig) return null;

  const expected = await hmacSign(data, secret);
  if (!timingSafeEqual(expected, sig)) return null;

  try {
    const raw = JSON.parse(b64urlDecodeToString(data)) as Partial<SessionPayload>;
    if (!raw.operatorId || !raw.name || !raw.role || typeof raw.iat !== "number") return null;
    if (Date.now() - raw.iat > TTL_MS) return null;
    return {
      operatorId: raw.operatorId,
      name: raw.name,
      role: raw.role,
      v: raw.v ?? 1,            // backwards-compat com tokens antigos
      iat: raw.iat,
    };
  } catch {
    return null;
  }
}

export const SESSION_COOKIE_NAME = "lactflow_session";
export const SESSION_TTL_SECONDS = TTL_DAYS * 24 * 60 * 60;
