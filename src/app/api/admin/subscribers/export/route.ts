import { NextResponse } from "next/server";
import { assertAdmin, errorResponse } from "@/lib/api";
import { listSubscribers } from "@/lib/db";

function cell(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  try {
    await assertAdmin(request);
    const url = new URL(request.url);
    const neighbourhood = url.searchParams.get("neighbourhood") || undefined;
    const status = url.searchParams.get("status") || undefined;
    const rows = (await listSubscribers({
      neighbourhood: neighbourhood || undefined,
      status: status || undefined,
    }));
    const header = ["email", "neighbourhood", "status", "interests", "consent_at", "consent_text", "source", "created_at"];
    const lines = [
      header.join(","),
      ...rows.map((row) =>
        [row.email, row.neighbourhood, row.status, row.interests, row.consentAt, row.consentText, row.sourcePath || "", row.createdAt]
          .map(cell)
          .join(","),
      ),
    ];
    return new NextResponse(`\uFEFF${lines.join("\n")}`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": "attachment; filename=last-stop-mail-subscribers.csv",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
