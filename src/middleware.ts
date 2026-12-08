import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { cookieOptions } from "./lib/http";
import { verifySessionToken, SESSION_COOKIE } from "./lib/session-token";
import { VISITOR_COOKIE } from "./lib/visitor";

const THIRTY_DAYS = 60 * 60 * 24 * 30;

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const existing = request.cookies.get(VISITOR_COOKIE)?.value;
  const visitor = existing && /^[A-Za-z0-9-]{8,80}$/.test(existing) ? existing : crypto.randomUUID();
  const requestHeaders = new Headers(request.headers);
  const isPublic = !pathname.startsWith("/admin") && !pathname.startsWith("/api");
  if (isPublic) requestHeaders.set("x-lsm-visitor", visitor);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  if (isPublic && visitor !== existing) {
    response.cookies.set(VISITOR_COOKIE, visitor, cookieOptions(THIRTY_DAYS));
  }

  if (!pathname.startsWith("/admin") || pathname.startsWith("/admin/login")) return response;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token).catch(() => null) : null;
  if (session) return response;
  const url = request.nextUrl.clone();
  url.pathname = "/admin/login";
  url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/|api/media/).*)"],
};
