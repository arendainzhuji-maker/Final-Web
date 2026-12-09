import { NextResponse } from "next/server";
import { verifyPassword } from "@/lib/auth";
import { getAdminByEmail } from "@/lib/db";
import { clientIp, cookieOptions, sameOrigin } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { SESSION_COOKIE, signSession } from "@/lib/session-token";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  const limit = rateLimit(`login:${clientIp(request)}`, 8, 15 * 60 * 1000);
  if (!limit.ok) return NextResponse.json({ error: "Too many attempts. Try again shortly." }, { status: 429 });
  const body = (await request.json().catch(() => null)) as { email?: string; password?: string } | null;
  const email = String(body?.email || "");
  const password = String(body?.password || "");
  const admin = (await getAdminByEmail(email));
  if (!admin || !verifyPassword(password, admin.password_hash)) {
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, await signSession(admin.email), cookieOptions(60 * 60 * 24 * 7));
  return response;
}
