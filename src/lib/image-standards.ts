/** Recommended upload dimensions for Last Stop Mail media. */

export type ImageKind = "postcardAd" | "businessCover" | "logo" | "profileBackground" | "teamPhoto";

export type ImageStandard = {
  kind: ImageKind;
  label: string;
  width: number;
  height: number;
  /** Human-readable ratio, e.g. "2:1". */
  ratio: string;
  hint: string;
};

export const IMAGE_STANDARDS: Record<ImageKind, ImageStandard> = {
  postcardAd: {
    kind: "postcardAd",
    label: "Digital postcard advertisement",
    width: 1200,
    height: 600,
    ratio: "2:1",
    hint: "Recommended 1200 × 600px (2:1 landscape).",
  },
  businessCover: {
    kind: "businessCover",
    label: "Business cover photograph",
    width: 1200,
    height: 675,
    ratio: "16:9",
    hint: "Recommended 1200 × 675px (16:9).",
  },
  logo: {
    kind: "logo",
    label: "Business logo",
    width: 500,
    height: 500,
    ratio: "1:1",
    hint: "Recommended 500 × 500px square canvas (1:1). Artwork is never cropped.",
  },
  profileBackground: {
    kind: "profileBackground",
    label: "Business profile background",
    width: 1800,
    height: 600,
    ratio: "3:1",
    hint: "Recommended 1800 × 600px (3:1).",
  },
  teamPhoto: {
    kind: "teamPhoto",
    label: "Team photograph",
    width: 800,
    height: 1000,
    ratio: "4:5",
    hint: "Recommended 800 × 1000px (4:5).",
  },
};

const RATIO_TOLERANCE = 0.04;

export function aspectMatches(
  width: number | null | undefined,
  height: number | null | undefined,
  standard: ImageStandard,
  tolerance = RATIO_TOLERANCE,
) {
  if (!width || !height || width <= 0 || height <= 0) return null;
  const actual = width / height;
  const expected = standard.width / standard.height;
  return Math.abs(actual - expected) <= tolerance;
}

/** Warning when proportions differ from the recommended format. Never blocks upload. */
export function proportionWarning(
  width: number | null | undefined,
  height: number | null | undefined,
  kind: ImageKind,
) {
  const standard = IMAGE_STANDARDS[kind];
  if (!width || !height) {
    return `Could not read image dimensions. Prefer ${standard.width} × ${standard.height}px (${standard.ratio}). Artwork will not be stretched.`;
  }
  // Cover photographs may also be prepared as 3:1 profile banners.
  if (kind === "businessCover") {
    const coverOk = aspectMatches(width, height, IMAGE_STANDARDS.businessCover);
    const bannerOk = aspectMatches(width, height, IMAGE_STANDARDS.profileBackground);
    if (coverOk || bannerOk) {
      if (
        (width === IMAGE_STANDARDS.businessCover.width && height === IMAGE_STANDARDS.businessCover.height) ||
        (width === IMAGE_STANDARDS.profileBackground.width && height === IMAGE_STANDARDS.profileBackground.height)
      ) {
        return null;
      }
      return `Dimensions are ${width} × ${height}px. Preferred sizes are 1200 × 675px (16:9) or 1800 × 600px (3:1). Artwork will not be stretched.`;
    }
  }
  const match = aspectMatches(width, height, standard);
  if (match) {
    if (width === standard.width && height === standard.height) return null;
    return `Dimensions are ${width} × ${height}px. Recommended size is ${standard.width} × ${standard.height}px (${standard.ratio}). Proportions look fine — artwork will not be stretched.`;
  }
  return `This image is ${width} × ${height}px. Recommended format is ${standard.width} × ${standard.height}px (${standard.ratio}). It will display without distortion, but may letterbox in the layout.`;
}

export async function readImageDimensions(file: File): Promise<{ width: number; height: number } | null> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml") {
    return null;
  }
  const url = URL.createObjectURL(file);
  try {
    const size = await new Promise<{ width: number; height: number } | null>((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = () => resolve(null);
      img.src = url;
    });
    return size;
  } finally {
    URL.revokeObjectURL(url);
  }
}
