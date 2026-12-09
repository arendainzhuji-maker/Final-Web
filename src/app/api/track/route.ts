import { NextResponse } from "next/server";
import { canTrack, recordEvent, type TrackEvent } from "@/lib/db";
import { clientIp, sameOrigin } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { ensureVisitor } from "@/lib/visitor";

const siteEvents = new Set<TrackEvent>(["quote_click", "service_view", "contact_click", "form_start"]);
const placementEvents = new Set<TrackEvent>(["code_copy", "profile_view", "offer_view", "offer_save", "offer_share", "outbound_click", "ad_click", "ad_impression"]);

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ ok: false }, { status: 403 });
  const limit = rateLimit(`view:${clientIp(request)}`, 80, 60 * 1000);
  if (!limit.ok) return NextResponse.json({ ok: false }, { status: 429 });
  const body = (await request.json().catch(() => null)) as {
    campaignId?: string;
    placementId?: string;
    type?: string;
    variant?: string;
    source?: string;
    label?: string;
    community?: string;
  } | null;
  const allowed = new Set<TrackEvent>([
    "page_view",
    "quote_click",
    "service_view",
    "contact_click",
    "form_start",
    "code_copy",
    "profile_view",
    "offer_view",
    "offer_save",
    "offer_share",
    "outbound_click",
    "ad_click",
    "ad_impression",
    "postcard_flip",
  ]);
  const type = allowed.has(body?.type as TrackEvent) ? (body?.type as TrackEvent) : null;
  if (!type) return NextResponse.json({ ok: false }, { status: 400 });
  const response = NextResponse.json({ ok: true });
  response.headers.set("Cache-Control", "no-store");
  const visitor = ensureVisitor(request, response);
  const label = (body?.label || "").slice(0, 200) || null;
  const community = (body?.community || "").slice(0, 80) || null;
  if (type === "contact_click" && body?.campaignId && body.placementId) {
    (await recordEvent(type, body.campaignId, body.placementId, visitor, null, "resident", label, community));
    return response;
  }
  if (siteEvents.has(type)) {
    const source = body?.source === "advertiser" || body?.source === "resident" ? body.source : null;
    (await recordEvent(type, null, null, visitor, null, source, label, community));
    return response;
  }
  if (!body?.campaignId || !(await canTrack(body.campaignId))) return NextResponse.json({ ok: false }, { status: 404 });
  if (type === "postcard_flip") {
    const source = body.source === "resident" || body.source === "advertiser" || body.source === "qr" ? body.source : "resident";
    (await recordEvent(type, body.campaignId, null, visitor, null, source, label, community));
    return response;
  }
  if (placementEvents.has(type)) {
    if (!body.placementId) return NextResponse.json({ ok: false }, { status: 400 });
    const source = body.source === "resident" || body.source === "advertiser" ? body.source : null;
    (await recordEvent(type, body.campaignId, body.placementId, visitor, null, source, label, community));
    return response;
  }
  const variant = body.variant === "a" || body.variant === "b" ? body.variant : null;
  const source = body.source === "qr" ? "qr" : body.source === "resident" || body.source === "advertiser" ? body.source : null;
  (await recordEvent("page_view", body.campaignId, null, visitor, variant, source, label, community));
  return response;
}
