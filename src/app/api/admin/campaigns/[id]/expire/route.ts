import { NextResponse } from "next/server";
import { assertAdmin, errorResponse } from "@/lib/api";
import { disableExpired } from "@/lib/db";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await assertAdmin(request);
    const { id } = await context.params;
    const result = (await disableExpired(id));
    if (!result.editor) return NextResponse.json({ error: "Campaign not found." }, { status: 404 });
    return NextResponse.json({ ...result.editor, disabled: result.disabled });
  } catch (error) {
    return errorResponse(error);
  }
}
