import { NextResponse } from "next/server";
import { getResidentAds } from "@/lib/db";
import { clientIp, sameOrigin } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ ads: [] }, { status: 403 });
  const limit = rateLimit(`saved:${clientIp(request)}`, 40, 60 * 1000);
  if (!limit.ok) return NextResponse.json({ ads: [] }, { status: 429 });
  const body = (await request.json().catch(() => null)) as { ids?: unknown } | null;
  const ids = Array.isArray(body?.ids) ? body.ids.filter((id): id is string => typeof id === "string") : [];
  return NextResponse.json({ ads: (await getResidentAds(ids)) });
}
