import { NextResponse } from "next/server";
import { assertAdmin, errorResponse } from "@/lib/api";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { getAdminByEmail, updateAdminPassword } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const session = await assertAdmin(request);
    const body = (await request.json().catch(() => null)) as { current?: string; next?: string } | null;
    const current = String(body?.current || "");
    const next = String(body?.next || "");
    if (next.length < 10) return NextResponse.json({ error: "Use at least 10 characters." }, { status: 400 });
    const admin = (await getAdminByEmail(session.email));
    if (!admin || !verifyPassword(current, admin.password_hash)) {
      return NextResponse.json({ error: "The current password is incorrect." }, { status: 400 });
    }
    (await updateAdminPassword(session.email, hashPassword(next)));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
