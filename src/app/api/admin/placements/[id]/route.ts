import { NextResponse } from "next/server";
import { assertAdmin, errorResponse } from "@/lib/api";
import { deletePlacement } from "@/lib/db";

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await assertAdmin(request);
    const { id } = await context.params;
    return NextResponse.json((await deletePlacement(id)));
  } catch (error) {
    return errorResponse(error);
  }
}
