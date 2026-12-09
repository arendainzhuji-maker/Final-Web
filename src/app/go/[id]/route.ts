import { NextResponse } from "next/server";
import { destinationFor, recordEvent } from "@/lib/db";
import { isSafeHttpUrl } from "@/lib/http";
import { getSession } from "@/lib/session";
import { ensureVisitor } from "@/lib/visitor";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const preview = new URL(request.url).searchParams.get("preview") === "1";
  if (preview) {
    const session = await getSession();
    if (!session) return new NextResponse("Not found", { status: 404 });
  }
  const destination = (await destinationFor(id, preview));
  if (!destination || !isSafeHttpUrl(destination.url)) return new NextResponse("Not found", { status: 404 });
  const response = NextResponse.redirect(destination.url, 302);
  response.headers.set("Cache-Control", "no-store");
  if (!preview) {
    const visitor = ensureVisitor(request, response);
    (await recordEvent("ad_click", destination.campaignId, destination.placementId, visitor, null, "resident", null, destination.community));
    (await recordEvent("outbound_click", destination.campaignId, destination.placementId, visitor, null, "resident", null, destination.community));
  }
  return response;
}
