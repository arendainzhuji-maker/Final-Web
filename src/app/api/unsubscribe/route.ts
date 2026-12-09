import { NextResponse } from "next/server";
import { unsubscribe } from "@/lib/db";
import { sameOrigin } from "@/lib/http";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  const form = await request.formData();
  const token = String(form.get("token") || "");
  if (!(await unsubscribe(token))) return NextResponse.redirect(new URL("/", request.url), 303);
  return NextResponse.redirect(new URL(`/unsubscribe/${token}?done=1`, request.url), 303);
}
