const STEPS = [480, 800, 1200];

function snap(width: number) {
  return Math.max(200, Math.min(1600, Math.floor(width / 10) * 10));
}

export function responsiveSources(imagePath: string, imageWidth: number | null) {
  const widths = new Set<number>();
  const cap = imageWidth && imageWidth > 0 ? snap(imageWidth) : null;
  for (const step of STEPS) {
    if (!cap || step <= cap) widths.add(step);
  }
  widths.add(cap ?? 1200);
  return [...widths]
    .sort((a, b) => a - b)
    .map((width) => `/api/media/${encodeURIComponent(imagePath)}?w=${width} ${width}w`)
    .join(", ");
}

export const AD_SIZES = "(min-width: 1040px) 370px, (min-width: 720px) calc(50vw - 1.75rem), calc(100vw - 2rem)";
