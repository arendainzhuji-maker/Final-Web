import { NextResponse } from "next/server";
import { assertAdmin, errorResponse } from "@/lib/api";
import { duplicateCampaign } from "@/lib/db";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await assertAdmin(request);
    const { id } = await context.params;
    return NextResponse.json({ id: (await duplicateCampaign(id)) });
  } catch (error) {
    return errorResponse(error);
  }
}
