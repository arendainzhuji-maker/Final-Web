import { NextResponse } from "next/server";
import { assertAdmin, errorResponse } from "@/lib/api";
import { saveContent } from "@/lib/content";
import { contentMeta, contentSchema } from "@/lib/content-schema";
import { firstZodError } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    await assertAdmin(request);
    const body = await request.json().catch(() => null);
    const parsed = contentSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    const id = (await saveContent({ ...parsed.data, meta: contentMeta(parsed.data) }));
    return NextResponse.json({ id });
  } catch (error) {
    return errorResponse(error);
  }
}
