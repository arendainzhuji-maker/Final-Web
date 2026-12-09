import { NextResponse } from "next/server";
import { CONSENT_TEXT, site } from "@/lib/config";
import { campaignExists, markWebhook, recordEvent, saveSubscriber } from "@/lib/db";
import { clientIp, safeReturnUrl, sameOrigin, wantsJson } from "@/lib/http";
import { notifySubscriber } from "@/lib/mail";
import { rateLimit } from "@/lib/rate-limit";
import { visitorFrom } from "@/lib/visitor";
import { firstZodError, subscribeSchema } from "@/lib/validators";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  const limit = rateLimit(`subscribe:${clientIp(request)}`, 6, 60 * 60 * 1000);
  if (!limit.ok) return finish(request, "Too many attempts. Try again shortly.", 429);

  const form = await request.formData();
  const parsed = subscribeSchema.safeParse({
    email: form.get("email"),
    neighbourhood: form.get("neighbourhood"),
    consent: form.get("consent"),
    company: form.get("company") || "",
    campaignId: form.get("campaignId") || "",
    sourcePath: form.get("sourcePath") || "",
    interests: form
      .getAll("interests")
      .map(String)
      .filter(Boolean)
      .join(", "),
  });
  if (!parsed.success) return finish(request, firstZodError(parsed.error), 400);
  if (parsed.data.company) return finish(request, null, 200, { ok: true, emailSent: false });

  const campaignId =
    parsed.data.campaignId && (await campaignExists(parsed.data.campaignId)) ? parsed.data.campaignId : null;
  const saved = (await saveSubscriber({
    email: parsed.data.email,
    neighbourhood: parsed.data.neighbourhood,
    consentText: CONSENT_TEXT,
    sourcePath: parsed.data.sourcePath || new URL(request.url).pathname,
    userAgent: request.headers.get("user-agent") || "",
    campaignId,
    interests: parsed.data.interests,
  }));
  const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
  const delivery = await notifySubscriber({
    email: parsed.data.email,
    neighbourhood: parsed.data.neighbourhood,
    consentAt: saved.consentAt,
    unsubscribeUrl: `${origin}/unsubscribe/${saved.token}`,
  });
  (await markWebhook(saved.id, delivery.webhook));
  (await recordEvent(
    "newsletter_signup",
    campaignId,
    null,
    visitorFrom(request),
    null,
    null,
    parsed.data.sourcePath || null,
    parsed.data.neighbourhood,
  ));
  return finish(request, null, 200, { ok: true, emailSent: delivery.emailSent, sender: site.inquiriesEmail });
}

function finish(request: Request, error: string | null, status: number, json?: Record<string, unknown>) {
  if (wantsJson(request)) {
    if (error) return NextResponse.json({ error }, { status });
    return NextResponse.json(json || { ok: true });
  }
  const back = safeReturnUrl(request);
  if (error) back.searchParams.set("subError", error);
  else back.searchParams.set("subscribed", "1");
  return NextResponse.redirect(back, 303);
}
