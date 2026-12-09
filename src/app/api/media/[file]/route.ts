import fs from "fs";
import { NextResponse } from "next/server";
import { mediaFile } from "@/lib/db";
import { isVercelBlobUrl, readBlobBytes } from "@/lib/storage";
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

function cacheHeaders(contentType: string) {
  return {
    "Content-Type": contentType,
    "Cache-Control": process.env.NODE_ENV === "production" ? "public, max-age=31536000, immutable" : "public, max-age=3600",
    "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
    "X-Content-Type-Options": "nosniff",
  };
}

export async function GET(request: Request, context: { params: Promise<{ file: string }> }) {
  const { file } = await context.params;
  const decoded = /^https?:\/\//i.test(file) ? file : decodeURIComponent(file);

  if (/^https?:\/\//i.test(decoded)) {
    if (isVercelBlobUrl(decoded)) {
      const blob = await readBlobBytes(decoded);
      if (!blob) return new NextResponse("Not found", { status: 404 });
      const extension = decoded.slice(decoded.lastIndexOf(".")).toLowerCase().split("?")[0];
      const contentType = blob.contentType || types[extension] || "application/octet-stream";
      return new NextResponse(Buffer.from(blob.bytes), { headers: cacheHeaders(contentType) });
    }
    return NextResponse.redirect(decoded, 307);
  }

  const full = mediaFile(decoded);
  if (!full) {
    // Fallback: object may live only on Blob after migration
    const blob = await readBlobBytes(`uploads/${decoded}`);
    if (blob) {
      const extension = decoded.slice(decoded.lastIndexOf(".")).toLowerCase();
      const contentType = blob.contentType || types[extension] || "application/octet-stream";
      return new NextResponse(Buffer.from(blob.bytes), { headers: cacheHeaders(contentType) });
    }
    return new NextResponse("Not found", { status: 404 });
  }

  const extension = full.slice(full.lastIndexOf(".")).toLowerCase();
  const width = requestedWidth(request);
  if (width && extension !== ".pdf" && extension !== ".svg") {
    const variant = await readWebpVariant(full, width);
    if (variant) {
      return new NextResponse(new Uint8Array(variant), {
        headers: cacheHeaders("image/webp"),
      });
    }
  }
  const body = new Uint8Array(fs.readFileSync(full));
  return new NextResponse(body, {
    headers: cacheHeaders(types[extension] || "application/octet-stream"),
  });
}
