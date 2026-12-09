/** Browser-safe media URL helpers (no Node fs). */

export function isVercelBlobUrl(value: string) {
  try {
    const host = new URL(value).hostname;
    return host.endsWith(".blob.vercel-storage.com") || host.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}

/** Browser-facing URL. Private Blob objects are proxied through /api/media. */
export function mediaPublicUrl(filename: string) {
  if (/^https?:\/\//i.test(filename)) {
    if (isVercelBlobUrl(filename)) return `/api/media/${encodeURIComponent(filename)}`;
    return filename;
  }
  if (filename.startsWith("/") && !filename.startsWith("/api/")) return filename;
  return `/api/media/${encodeURIComponent(filename)}`;
}
