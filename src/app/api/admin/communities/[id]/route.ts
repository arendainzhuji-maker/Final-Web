import { NextResponse } from "next/server";
import { assertAdmin, errorResponse } from "@/lib/api";
import { deleteCommunity, saveCommunity } from "@/lib/db";
import { communitySchema, firstZodError } from "@/lib/validators";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await assertAdmin(request);
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = communitySchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    (await saveCommunity({ ...parsed.data, id }));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await assertAdmin(request);
    const { id } = await context.params;
    (await deleteCommunity(id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
