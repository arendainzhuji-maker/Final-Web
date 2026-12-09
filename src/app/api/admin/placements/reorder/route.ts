import { NextResponse } from "next/server";
import { z } from "zod";
import { assertAdmin, errorResponse } from "@/lib/api";
import { reorderPlacements } from "@/lib/db";
import { firstZodError } from "@/lib/validators";

const schema = z.object({
  campaignId: z.string().uuid(),
  slots: z.array(z.string().uuid().nullable()).length(12),
});

export async function POST(request: Request) {
  try {
    await assertAdmin(request);
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    return NextResponse.json((await reorderPlacements(parsed.data.campaignId, parsed.data.slots)));
  } catch (error) {
    return errorResponse(error);
  }
}
