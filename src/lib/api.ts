import { NextResponse } from "next/server";
import { AppError } from "./errors";
import { sameOrigin } from "./http";
import { getSession } from "./session";

export async function assertAdmin(req: Request) {
  if (!sameOrigin(req)) throw new AppError("Forbidden.", 403);
  const session = await getSession();
  if (!session) throw new AppError("Sign in required.", 401);
  return session;
}

export function errorResponse(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error(error);
  return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
}
