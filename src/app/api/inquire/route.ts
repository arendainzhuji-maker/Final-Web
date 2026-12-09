import { NextResponse } from "next/server";
import { campaignExists, recordEvent, saveInquiry, setInquiryNotice } from "@/lib/db";
import { clientIp, safeReturnUrl, sameOrigin, wantsJson } from "@/lib/http";
import { notifyInquiry } from "@/lib/mail";
import { rateLimit } from "@/lib/rate-limit";
import { visitorFrom } from "@/lib/visitor";
import { firstZodError, inquirySchema } from "@/lib/validators";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  const limit = rateLimit(`inquire:${clientIp(request)}`, 6, 60 * 60 * 1000);
  if (!limit.ok) return finish(request, "Too many attempts. Try again shortly.", 429);
  const form = await request.formData();
  const parsed = inquirySchema.safeParse({
    businessName: form.get("businessName"),
    contactName: form.get("contactName"),
    email: form.get("email"),
    phone: form.get("phone") || "",
    industry: form.get("industry") || "",
    neighbourhood: form.get("neighbourhood") || "",
    message: form.get("message") || "",
    company: form.get("company") || "",
    campaignId: form.get("campaignId") || "",
    sourcePath: form.get("sourcePath") || "",
    service: form.get("service") || "",
    city: form.get("city") || "",
    quantity: form.get("quantity") || "",
    details: detailBlock(form),
    started: form.get("started") || "",
  });
  if (!parsed.success) return finish(request, firstZodError(parsed.error), 400);
  if (parsed.data.company || submittedTooFast(parsed.data.started)) return finish(request, null, 200, { ok: true, emailed: false });
  const campaignId = parsed.data.campaignId && (await campaignExists(parsed.data.campaignId)) ? parsed.data.campaignId : null;
  const id = (await saveInquiry({ ...parsed.data, campaignId }));
  (await recordEvent("inquiry_submit", campaignId, null, visitorFrom(request), null, "advertiser", parsed.data.service || parsed.data.sourcePath, parsed.data.city || null));
  const delivery = await notifyInquiry(parsed.data);
  const notice = delivery.sent ? "sent" : delivery.reason === "smtp_not_configured" ? "pending" : "failed";
  (await setInquiryNotice(id, notice));
  return finish(request, null, 200, { ok: true, emailed: delivery.sent });
}

function detailBlock(form: FormData) {
  const rows: [string, string][] = [
    ["Product", String(form.get("productType") || "")],
    ["Dimensions", String(form.get("dimensions") || "")],
    ["Paper and finish", String(form.get("paperFinish") || "")],
    ["Design", String(form.get("designNeeds") || "")],
    ["Preferred completion", String(form.get("completionDate") || "")],
    ["Target neighbourhoods", String(form.get("neighbourhoods") || "")],
    ["Material", String(form.get("material") || "")],
    ["Delivery method", String(form.get("deliveryMethod") || "")],
    ["Requested delivery date", String(form.get("deliveryDate") || "")],
    ["Printing required", String(form.get("printingRequired") || "")],
    ["Include", String(form.get("include") || "")],
  ];
  return rows
    .map(([label, value]) => [label, value.trim()] as const)
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");
}

function submittedTooFast(started: string) {
  const stamp = Number(started);
  if (!Number.isFinite(stamp) || stamp <= 0) return false;
  return Date.now() - stamp < 1200;
}

function finish(request: Request, error: string | null, status: number, json?: Record<string, unknown>) {
  if (wantsJson(request)) {
    if (error) return NextResponse.json({ error }, { status });
    return NextResponse.json(json || { ok: true });
  }
  const back = safeReturnUrl(request);
  if (error) back.searchParams.set("inqError", error);
  else back.searchParams.set("inquiry", "1");
  return NextResponse.redirect(back, 303);
}
