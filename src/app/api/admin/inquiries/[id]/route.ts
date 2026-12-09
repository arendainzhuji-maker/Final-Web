import { NextResponse } from "next/server";
import { assertAdmin, errorResponse } from "@/lib/api";
import { inquiryById, setInquiryNotice } from "@/lib/db";
import { notifyInquiry } from "@/lib/mail";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await assertAdmin(request);
    const { id } = await params;
    const inquiry = (await inquiryById(id));
    if (!inquiry) return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
    const delivery = await notifyInquiry({
      businessName: inquiry.businessName,
      contactName: inquiry.contactName,
      email: inquiry.email,
      phone: inquiry.phone,
      neighbourhood: inquiry.neighbourhood,
      message: inquiry.message,
      sourcePath: inquiry.sourcePath,
      service: inquiry.service,
      city: inquiry.city,
      quantity: inquiry.quantity,
      details: inquiry.details,
      industry: inquiry.industry,
    });
    const notice = delivery.sent ? "sent" : delivery.reason === "smtp_not_configured" ? "pending" : "failed";
    (await setInquiryNotice(id, notice));
    return NextResponse.redirect(new URL("/admin/inquiries", request.url), 303);
  } catch (error) {
    return errorResponse(error);
  }
}
