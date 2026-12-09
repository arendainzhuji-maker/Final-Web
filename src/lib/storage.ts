import fs from "fs/promises";
import path from "path";
import { get, put } from "@vercel/blob";

export function uploadDir() {
  const configured = process.env.DATA_DIR?.trim();
  const dataDir = configured ? path.resolve(configured) : path.join(process.cwd(), "data");
  return path.join(dataDir, "uploads");
}

export function blobToken() {
  return process.env.BLOB_READ_WRITE_TOKEN?.trim() || undefined;
}

export function isVercelBlobUrl(value: string) {
  try {
    const host = new URL(value).hostname;
    return host.endsWith(".blob.vercel-storage.com") || host.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}

function blobAccess(): "public" | "private" {
  const configured = process.env.BLOB_ACCESS?.trim().toLowerCase();
  if (configured === "public") return "public";
  return "private";
}

export async function saveUploadBytes(bytes: Uint8Array, filename: string, contentType: string) {
  const token = blobToken();
  if (token) {
    const blob = await put(`uploads/${filename}`, Buffer.from(bytes), {
      access: blobAccess(),
      contentType,
      addRandomSuffix: false,
      token,
      allowOverwrite: true,
    });
    return { urlOrPath: blob.url, storedAs: "blob" as const };
  }

  const directory = uploadDir();
  await fs.mkdir(directory, { recursive: true });
  await fs.writeFile(path.join(directory, filename), bytes);
  return { urlOrPath: filename, storedAs: "local" as const };
}

export function resolveMediaPath(filename: string) {
  if (/^https?:\/\//i.test(filename)) return null;
  const root = path.resolve(uploadDir());
  const full = path.resolve(root, filename);
  if (full !== root && !full.startsWith(`${root}${path.sep}`)) return null;
  return full;
}

/** Browser-facing URL. Private Blob objects are proxied through /api/media. */
export function mediaPublicUrl(filename: string) {
  if (/^https?:\/\//i.test(filename)) {
    if (isVercelBlobUrl(filename)) return `/api/media/${encodeURIComponent(filename)}`;
    return filename;
  }
  return `/api/media/${encodeURIComponent(filename)}`;
}

/** Stream a private (or public) Blob object for the media API. */
export async function readBlobBytes(urlOrPathname: string) {
  const token = blobToken();
  if (!token) return null;
  try {
    const result = await get(urlOrPathname, {
      access: blobAccess(),
      token,
    });
    if (!result || !("stream" in result) || !result.stream) return null;
    const reader = result.stream.getReader();
    const chunks: Uint8Array[] = [];
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) chunks.push(value);
    }
    const total = chunks.reduce((n, c) => n + c.byteLength, 0);
    const merged = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }
    const contentType =
      result.blob && "contentType" in result.blob
        ? String((result.blob as { contentType?: string }).contentType || "")
        : result.headers?.get("content-type") || "";
    return { bytes: merged, contentType };
  } catch {
    return null;
  }
}
