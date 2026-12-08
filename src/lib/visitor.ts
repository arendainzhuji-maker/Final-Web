import { NextResponse } from "next/server";
import { cookieOptions } from "./http";

export const VISITOR_COOKIE = "lsm_vid";
const THIRTY_DAYS = 60 * 60 * 24 * 30;

export function visitorFrom(request: Request) {
  const header = request.headers.get("cookie") || "";
  const match = header.match(/(?:^|;\s*)lsm_vid=([A-Za-z0-9-]{8,80})/);
  return match?.[1] ?? null;
}

export function ensureVisitor(request: Request, response: NextResponse) {
  const existing = visitorFrom(request);
  if (existing) return existing;
  const id = crypto.randomUUID();
  response.cookies.set(VISITOR_COOKIE, id, cookieOptions(THIRTY_DAYS));
  return id;
}
