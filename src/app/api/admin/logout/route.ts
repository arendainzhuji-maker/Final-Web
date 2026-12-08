import { NextResponse } from "next/server";
import { cookieOptions, sameOrigin } from "@/lib/http";
import { SESSION_COOKIE } from "@/lib/session-token";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  const response = NextResponse.redirect(new URL("/admin/login", request.url), 303);
  response.cookies.set(SESSION_COOKIE, "", cookieOptions(0));
  return response;
}
