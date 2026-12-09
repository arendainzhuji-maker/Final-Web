import { NextResponse } from "next/server";
import { assertAdmin, errorResponse } from "@/lib/api";
import { saveCommunity } from "@/lib/db";
import { communitySchema, firstZodError } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    await assertAdmin(request);
    const body = await request.json().catch(() => null);
    const parsed = communitySchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    const id = (await saveCommunity(parsed.data));
    return NextResponse.json({ id });
  } catch (error) {
    return errorResponse(error);
  }
}
