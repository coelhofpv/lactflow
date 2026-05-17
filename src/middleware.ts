import { NextResponse, type NextRequest } from "next/server";
import {
  verifySessionToken,
  SESSION_COOKIE_NAME,
} from "@/lib/auth/session-core";
import { updateSession } from "@/lib/supabase/middleware";

const PROTECTED = [/^\/embalagem(\/|$)/, /^\/dashboard(\/|$)/, /^\/coleta(\/|$)/];
const PUBLIC_ONLY = [/^\/login(\/|$)/];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Manter o refresh do token Supabase (defensivo, mesmo sem Auth próprio)
  const baseResponse = await updateSession(request);

  const secret = process.env.SESSION_SECRET;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token && secret ? await verifySessionToken(token, secret) : null;

  // /login → se já logado, manda pro destino (?next= ou /embalagem)
  if (PUBLIC_ONLY.some((rx) => rx.test(pathname)) && session) {
    const url = request.nextUrl.clone();
    const next = request.nextUrl.searchParams.get("next");
    url.pathname = next && next.startsWith("/") ? next : "/embalagem";
    url.search = "";
    return NextResponse.redirect(url);
  }

  // Rotas protegidas exigem sessão
  if (PROTECTED.some((rx) => rx.test(pathname)) && !session) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }

  return baseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|api/reports|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
