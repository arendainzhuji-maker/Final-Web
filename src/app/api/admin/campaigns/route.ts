import { NextResponse } from "next/server";
import { z } from "zod";
import { assertAdmin, errorResponse } from "@/lib/api";
import { createCampaign } from "@/lib/db";
import { firstZodError } from "@/lib/validators";

const schema = z
  .object({
    name: z.string().trim().min(1, "Enter a campaign name.").max(120),
    neighbourhood: z.string().trim().min(1, "Enter a neighbourhood.").max(120),
    startsOn: z.string().trim().optional().default(""),
    endsOn: z.string().trim().optional().default(""),
  })
  .refine((value) => !value.startsOn || !value.endsOn || value.endsOn >= value.startsOn, {
    message: "The end date must be on or after the start date.",
  })
  .refine((value) => !value.startsOn || /^\d{4}-\d{2}-\d{2}$/.test(value.startsOn), { message: "Use a valid start date." })
  .refine((value) => !value.endsOn || /^\d{4}-\d{2}-\d{2}$/.test(value.endsOn), { message: "Use a valid end date." });

export async function POST(request: Request) {
  try {
    await assertAdmin(request);
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    const id = (await createCampaign(parsed.data));
    return NextResponse.json({ id });
  } catch (error) {
    return errorResponse(error);
  }
}
