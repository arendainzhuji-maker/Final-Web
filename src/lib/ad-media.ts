/** Helpers for advertisement artwork that must never be cropped or distorted. */

import { mediaPublicUrl } from "@/lib/media-url";

export type AdShape = "portrait" | "landscape" | "square" | "wide" | "unknown";

export function mediaUrl(path: string | null | undefined, width?: number) {
  if (!path) return "";
  // Static public assets stay direct; local uploads + private Blob go through /api/media.
  const base = path.startsWith("/") && !path.startsWith("/api/") ? path : mediaPublicUrl(path);
  if (!width || base.includes("?") || /\.svg($|\?)/i.test(base) || /\.pdf($|\?)/i.test(base)) return base;
  return `${base}?w=${width}`;
}

export function adShape(width: number | null | undefined, height: number | null | undefined): AdShape {
  if (!width || !height || width <= 0 || height <= 0) return "unknown";
  const ratio = width / height;
  if (ratio >= 1.75) return "wide";
  if (ratio >= 1.12) return "landscape";
  if (ratio <= 0.88) return "portrait";
  return "square";
}

/** Force intrinsic ratio via CSS — SVG naturalWidth is unreliable in Chromium. */
export function adAspectStyle(width: number | null | undefined, height: number | null | undefined) {
  if (!width || !height || width <= 0 || height <= 0) return undefined;
  return { aspectRatio: `${width} / ${height}` } as const;
}

/** Responsive srcSet for advertisement artwork. Variants use fit:inside (proportion-safe). */
export function adSrcSet(path: string | null | undefined) {
  if (!path || /\.svg($|\?)/i.test(path) || /\.pdf($|\?)/i.test(path)) return undefined;
  const widths = [400, 600, 800, 1000, 1200, 1600];
  return widths.map((width) => `${mediaUrl(path, width)} ${width}w`).join(", ");
}

export function adSizes(context: "postcard" | "profile" | "lightbox" = "postcard") {
  if (context === "lightbox") return "min(92vw, 40rem)";
  if (context === "profile") return "(max-width: 760px) 92vw, 40rem";
  return "(max-width: 520px) 92vw, (max-width: 900px) 45vw, min(38rem, 42vw)";
}
