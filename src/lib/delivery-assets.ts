import { mediaPublicUrl } from "@/lib/media-url";

export const DELIVERY_IMAGE_HINT = "1600 × 1000 px (16:10). Keep important content inside the frame.";

export const DELIVERY_OPTION_SLOTS = [
  {
    slot: "delivery-card-post",
    key: "neighbourhoodMail" as const,
    label: "Canada Post Neighbourhood Mail",
    hint: "Photograph for the Neighbourhood Mail service card.",
    methodValue: "Canada Post Neighbourhood Mail",
    methodParam: "neighbourhood-mail",
  },
  {
    slot: "delivery-card-door",
    key: "doorToDoor" as const,
    label: "Door-to-Door Delivery",
    hint: "Photograph for the door-to-door service card.",
    methodValue: "Door-to-door delivery",
    methodParam: "door-to-door",
  },
] as const;

export const DELIVERY_TRANSPARENCY_SLOT = {
  slot: "delivery-report",
  key: "report" as const,
  label: "Delivery transparency image",
  hint: "Optional GPS route report screenshot or delivery photograph shown beside Know Where Your Message Goes.",
} as const;

export type DeliveryOptionKey = (typeof DELIVERY_OPTION_SLOTS)[number]["key"];

export type DeliveryOptionPhoto = {
  src: string;
  alt: string;
};

export function deliveryOptionPhotos(
  items: { meta: { slot?: string }; imagePath: string | null; subtitle: string; title: string }[],
): Partial<Record<DeliveryOptionKey, DeliveryOptionPhoto>> {
  const map: Partial<Record<DeliveryOptionKey, DeliveryOptionPhoto>> = {};
  for (const def of DELIVERY_OPTION_SLOTS) {
    const hit = items.find((item) => item.meta.slot === def.slot && item.imagePath);
    if (hit?.imagePath) {
      map[def.key] = {
        src: mediaPublicUrl(hit.imagePath),
        alt: hit.subtitle || hit.title || def.label,
      };
    }
  }
  return map;
}

export function deliveryTransparencyPhoto(
  items: { meta: { slot?: string }; imagePath: string | null; subtitle: string; title: string }[],
): DeliveryOptionPhoto | null {
  const hit = items.find((item) => item.meta.slot === DELIVERY_TRANSPARENCY_SLOT.slot && item.imagePath);
  if (!hit?.imagePath) return null;
  return {
    src: mediaPublicUrl(hit.imagePath),
    alt: hit.subtitle || hit.title || DELIVERY_TRANSPARENCY_SLOT.label,
  };
}

export function resolveDeliveryMethod(param?: string | null) {
  if (!param) return "";
  const normalized = param.trim().toLowerCase();
  const byParam = DELIVERY_OPTION_SLOTS.find((item) => item.methodParam === normalized);
  if (byParam) return byParam.methodValue;
  const byValue = DELIVERY_OPTION_SLOTS.find((item) => item.methodValue.toLowerCase() === normalized);
  if (byValue) return byValue.methodValue;
  if (normalized.includes("neighbourhood") || normalized.includes("neighborhood") || normalized.includes("canada post")) {
    return "Canada Post Neighbourhood Mail";
  }
  if (normalized.includes("door") || normalized.includes("foot") || normalized.includes("on-foot")) {
    return "Door-to-door delivery";
  }
  return "";
}
