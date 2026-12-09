import { NextResponse } from "next/server";
import { assertAdmin, errorResponse } from "@/lib/api";
import { savePlacement } from "@/lib/db";
import { firstZodError, placementSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    await assertAdmin(request);
    const body = await request.json().catch(() => null);
    const parsed = placementSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    return NextResponse.json(
      (await savePlacement({
        ...parsed.data,
        offerExpiresOn: parsed.data.offerExpiresOn,
        description: parsed.data.description || "",
      })),
    );
  } catch (error) {
    return errorResponse(error);
  }
}
