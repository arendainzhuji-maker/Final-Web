import fs from "fs";
import { NextResponse } from "next/server";
import { mediaFile } from "@/lib/db";
import { readWebpVariant } from "@/lib/variants";

const types: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
  ".svg": "image/svg+xml",
};

function requestedWidth(request: Request) {
  const value = new URL(request.url).searchParams.get("w");
  if (!value || !/^\d{3,4}$/.test(value)) return null;
  const width = Number(value);
  if (width < 200 || width > 1600 || width % 10 !== 0) return null;
  return width;
}

export async function GET(request: Request, context: { params: Promise<{ file: string }> }) {
  const { file } = await context.params;
  const full = mediaFile(file);
  if (!full) return new NextResponse("Not found", { status: 404 });
  const extension = full.slice(full.lastIndexOf(".")).toLowerCase();
  const width = requestedWidth(request);
  if (width && extension !== ".pdf" && extension !== ".svg") {
    const variant = await readWebpVariant(full, width);
    if (variant) {
      return new NextResponse(new Uint8Array(variant), {
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": process.env.NODE_ENV === "production" ? "public, max-age=31536000, immutable" : "public, max-age=3600",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }
  }
  const body = new Uint8Array(fs.readFileSync(full));
  return new NextResponse(body, {
    headers: {
      "Content-Type": types[extension] || "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
