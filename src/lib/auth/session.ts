/**
 * Wrapper server-only para cookies + sessão.
 * O verifySessionToken/createSessionToken puros vivem em session-core.ts
 * (edge-safe) para serem usados pelo middleware.
 */
import "server-only";
import { cookies } from "next/headers";
import {
  createSessionToken as createTokenCore,
  verifySessionToken as verifyTokenCore,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  type SessionPayload,
} from "./session-core";

export type { SessionPayload, Role } from "./session-core";
export { SESSION_COOKIE_NAME };

function requireSecret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s) throw new Error("SESSION_SECRET ausente no .env");
  return s;
}

export async function createSessionToken(payload: Omit<SessionPayload, "iat">) {
  return createTokenCore(payload, requireSecret());
}

export async function setSessionCookie(token: string) {
  const store = await cookies();
  // `secure: true` exige HTTPS. Em deploys internos via IP local
  // (LAN da fábrica) o LactFlow roda em HTTP — opt-in explícito via
  // SESSION_COOKIE_SECURE=1 quando estiver atrás de HTTPS.
  const secure = process.env.SESSION_COOKIE_SECURE === "1";
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie() {
  // Em Server Components puros, cookies() é read-only — set/delete lança erro.
  // Silenciamos pra permitir chamada de dentro de getCurrentOperator durante
  // render. A próxima Server Action / Route Handler limpa de verdade
  // (ou o middleware ignora porque sessionVersion não bate e devolve null igual).
  try {
    const store = await cookies();
    store.delete(SESSION_COOKIE_NAME);
  } catch {
    // RSC render — ignorar
  }
}

export async function readSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyTokenCore(token, requireSecret());
}
