import { mediaPublicUrl } from "@/lib/media-url";

export type PrintingProduct = {
  name: string;
  body: string;
  quoteValue: string;
  imagePath?: string | null;
  imageAlt?: string;
  /** Static public fallback, e.g. /images/printing/flyers.jpg */
  publicSrc?: string | null;
};

function mediaSrc(path: string) {
  return mediaPublicUrl(path);
}

export const HERO_PIECE_SLOTS = [
  { slot: "printing-hero-flyer", key: "flyer", label: "Flyer", hint: "Tall flyer artwork for the floating left piece." },
  { slot: "printing-hero-postcard", key: "postcard", label: "Postcard", hint: "Landscape postcard for the centre piece." },
  { slot: "printing-hero-hanger", key: "hanger", label: "Door hanger", hint: "Tall door hanger for the right piece." },
  { slot: "printing-hero-card", key: "card", label: "Business card", hint: "Landscape card for the lower left piece." },
] as const;

export type HeroPieceKey = (typeof HERO_PIECE_SLOTS)[number]["key"];

export const PRODUCT_IMAGE_HINT = "1600 × 1000 px (16:10). Keep important content inside the frame.";

export const DESIGN_AD_SLOTS = [
  {
    slot: "printing-design-left",
    key: "left" as const,
    label: "Left advertisement",
    hint: "Back-left piece, tilted counterclockwise. Artwork is shown in full without cropping.",
  },
  {
    slot: "printing-design-right",
    key: "right" as const,
    label: "Right advertisement",
    hint: "Back-right piece, tilted clockwise. Artwork is shown in full without cropping.",
  },
  {
    slot: "printing-design-front",
    key: "front" as const,
    label: "Front advertisement",
    hint: "Centre piece in front of the other two. Artwork is shown in full without cropping.",
  },
];

export type DesignAdKey = (typeof DESIGN_AD_SLOTS)[number]["key"];

export function designAdMap(
  items: { meta: { slot?: string }; imagePath: string | null; subtitle: string; title: string }[],
): Partial<Record<DesignAdKey, { src: string; alt: string }>> {
  const map: Partial<Record<DesignAdKey, { src: string; alt: string }>> = {};
  for (const def of DESIGN_AD_SLOTS) {
    const hit = items.find((item) => item.meta.slot === def.slot && item.imagePath);
    if (hit?.imagePath) {
      map[def.key] = { src: mediaSrc(hit.imagePath), alt: hit.subtitle || hit.title || def.label };
    }
  }
  // Legacy unordered printing-design uploads fill empty slots left → right → front
  const legacy = items.filter((item) => item.meta.slot === "printing-design" && item.imagePath);
  const keys = DESIGN_AD_SLOTS.map((item) => item.key);
  let i = 0;
  for (const key of keys) {
    if (map[key] || !legacy[i]) continue;
    const hit = legacy[i++];
    map[key] = { src: mediaSrc(hit.imagePath!), alt: hit.subtitle || hit.title || key };
  }
  return map;
}

export const defaultPrintingProducts: Omit<PrintingProduct, "imagePath" | "imageAlt">[] = [
  {
    name: "Flyers",
    body: "Promote your services, events and special offers.",
    quoteValue: "Flyers",
    publicSrc: "/images/printing/flyers.jpg",
  },
  {
    name: "Postcards",
    body: "Make a memorable impression with direct mail.",
    quoteValue: "Postcards",
    publicSrc: "/images/printing/postcards.jpg",
  },
  {
    name: "Door Hangers",
    body: "Take your message directly to the doorstep.",
    quoteValue: "Door hangers",
    publicSrc: "/images/printing/door-hangers.jpg",
  },
  {
    name: "Business Cards",
    body: "Make every introduction count.",
    quoteValue: "Business cards",
    publicSrc: "/images/printing/business-cards.jpg",
  },
  {
    name: "Brochures",
    body: "Tell your business\u2019s story in greater detail.",
    quoteValue: "Brochures",
    publicSrc: "/images/printing/brochures.jpg",
  },
  {
    name: "Custom Printing",
    body: "Something different? Let's bring it to life.",
    quoteValue: "Custom marketing materials",
    publicSrc: "/images/printing/custom-printing.jpg",
  },
];

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, " ");
}

export function mergePrintingProducts(
  photos: { title: string; subtitle: string; body: string; imagePath: string | null; published?: boolean }[],
): PrintingProduct[] {
  const catalogue = photos.filter((item) => item.imagePath || item.body?.trim());
  const used = new Set<string>();

  const base = defaultPrintingProducts.map((product) => {
    const match =
      catalogue.find((item) => normalize(item.title) === normalize(product.name)) ||
      catalogue.find((item) => normalize(item.title) === normalize(product.quoteValue));
    if (match) used.add(match.title);
    return {
      ...product,
      body: match?.body?.trim() || product.body,
      imagePath: match?.imagePath || null,
      publicSrc: product.publicSrc || null,
      imageAlt: match?.subtitle || product.name,
    };
  });

  const extras = catalogue
    .filter((item) => !used.has(item.title) && item.imagePath)
    .map((item) => ({
      name: item.title,
      body: item.body?.trim() || "Tell us about the piece you need.",
      quoteValue: item.subtitle?.trim() || item.title,
      imagePath: item.imagePath,
      imageAlt: item.subtitle || item.title,
    }));

  return [...base, ...extras];
}

export function heroPieceMap(
  items: { meta: { slot?: string }; imagePath: string | null; subtitle: string; title: string }[],
): Partial<Record<HeroPieceKey, { src: string; alt: string }>> {
  const map: Partial<Record<HeroPieceKey, { src: string; alt: string }>> = {};
  for (const def of HERO_PIECE_SLOTS) {
    const hit = items.find((item) => item.meta.slot === def.slot && item.imagePath);
    if (hit?.imagePath) {
      map[def.key] = { src: mediaSrc(hit.imagePath), alt: hit.subtitle || hit.title || def.label };
    }
  }
  // Legacy: ordered printing-hero uploads fill empty piece slots
  const legacy = items.filter((item) => item.meta.slot === "printing-hero" && item.imagePath);
  const keys = HERO_PIECE_SLOTS.map((item) => item.key);
  let legacyIndex = 0;
  for (const key of keys) {
    if (map[key] || !legacy[legacyIndex]) continue;
    const hit = legacy[legacyIndex++];
    map[key] = { src: mediaSrc(hit.imagePath!), alt: hit.subtitle || hit.title || key };
  }
  return map;
}
