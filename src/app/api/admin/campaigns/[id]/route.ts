import { NextResponse } from "next/server";
import { assertAdmin, errorResponse } from "@/lib/api";
import { archiveCampaign, deleteCampaign, updateCampaign } from "@/lib/db";
import { campaignSchema, firstZodError } from "@/lib/validators";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await assertAdmin(request);
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    if (body && typeof body === "object" && "action" in body && body.action === "archive") {
      return NextResponse.json((await archiveCampaign(id)));
    }
    const parsed = campaignSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    return NextResponse.json((await updateCampaign(id, parsed.data)));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await assertAdmin(request);
    const { id } = await context.params;
    (await deleteCampaign(id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
