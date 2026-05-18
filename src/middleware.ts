import { NextResponse, type NextRequest } from "next/server";
import {
  verifySessionToken,
  SESSION_COOKIE_NAME,
} from "@/lib/auth/session-core";
import { updateSession } from "@/lib/supabase/middleware";

const PROTECTED = [/^\/embalagem(\/|$)/, /^\/dashboard(\/|$)/, /^\/coleta(\/|$)/, /^\/estoque(\/|$)/];
const PUBLIC_ONLY = [/^\/login(\/|$)/];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Manter o refresh do token Supabase (defensivo, mesmo sem Auth próprio)
  const baseResponse = await updateSession(request);

  const secret = process.env.SESSION_SECRET;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token && secret ? await verifySessionToken(token, secret) : null;

  const isProtected = PROTECTED.some((rx) => rx.test(pathname));
  const isPublicOnly = PUBLIC_ONLY.some((rx) => rx.test(pathname));

  // Log curto só pras rotas que importam (não polui com /_next/static)
  if (isProtected || isPublicOnly) {
    console.log("[mw]", request.method, pathname, {
      hasCookie: !!token,
      sessionValid: !!session,
    });
  }

  // /login → se já logado, manda pro destino (?next= ou /embalagem)
  if (isPublicOnly && session) {
    const url = request.nextUrl.clone();
    const next = request.nextUrl.searchParams.get("next");
    url.pathname = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
    url.search = "";
    console.log("[mw] já logado, redirecionando para", url.pathname);
    return NextResponse.redirect(url);
  }

  // Rotas protegidas exigem sessão
  if (isProtected && !session) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname)}`;
    console.log("[mw] sem sessão, redirecionando para /login");
    return NextResponse.redirect(url);
  }

  return baseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|api/reports|diag|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
