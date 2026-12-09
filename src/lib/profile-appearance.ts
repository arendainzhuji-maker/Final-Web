import { phoneHref, publicWebsite, websiteAction } from "./offer-action";
import type { PublicAd } from "./types";

export type HeroStyle = "default" | "branded" | "photo";
export type ProfileCta = "" | "call" | "website" | "quote" | "book" | "tickets" | "shop" | "contact";

export const HERO_STYLES: { value: HeroStyle; label: string }[] = [
  { value: "default", label: "Last Stop Mail default background" },
  { value: "branded", label: "Customized branded background" },
  { value: "photo", label: "Uploaded photographic background" },
];

export const PROFILE_CTAS: { value: ProfileCta; label: string }[] = [
  { value: "", label: "Automatic" },
  { value: "call", label: "Call Business" },
  { value: "website", label: "Visit Website" },
  { value: "quote", label: "Request a Quote" },
  { value: "book", label: "Book Now" },
  { value: "tickets", label: "Get Tickets" },
  { value: "shop", label: "Shop Now" },
  { value: "contact", label: "Contact Business" },
];

const DEFAULT_PRIMARY = "#173d2b";
const DEFAULT_SECONDARY = "#255b39";
const DEFAULT_TEXT = "#f7f1df";

export function sanitizeHexColor(value: string | null | undefined, fallback: string) {
  const raw = (value || "").trim();
  return /^#[0-9A-Fa-f]{6}$/.test(raw) ? raw.toLowerCase() : fallback;
}

export function clampPercent(value: number | null | undefined, fallback = 50) {
  const n = typeof value === "number" && Number.isFinite(value) ? value : fallback;
  return Math.min(100, Math.max(0, n));
}

export function clampOverlay(value: number | null | undefined, fallback = 0.55) {
  const n = typeof value === "number" && Number.isFinite(value) ? value : fallback;
  return Math.min(0.85, Math.max(0.2, n));
}

export function heroStyleOf(value: string | null | undefined): HeroStyle {
  if (value === "branded" || value === "photo") return value;
  return "default";
}

export function profileCtaOf(value: string | null | undefined): ProfileCta {
  return PROFILE_CTAS.some((item) => item.value === value) ? (value as ProfileCta) : "";
}

export function mediaUrl(path: string | null | undefined) {
  if (!path) return "";
  if (path.startsWith("/") && !path.startsWith("/api/")) return path;
  return `/api/media/${encodeURIComponent(path)}`;
}

export function isPlaceholderArtwork(originalFilename: string | null | undefined, explicit?: boolean | null) {
  if (explicit === true) return true;
  return Boolean(originalFilename && /placeholder/i.test(originalFilename));
}

export type ProfileAction = {
  key: string;
  label: string;
  href: string;
  external?: boolean;
  track?: "contact_click" | "outbound_click";
};

function labelFor(cta: Exclude<ProfileCta, "">, fallbackWebsite: string | null, custom?: string | null) {
  const override = (custom || "").trim();
  if (override) return override;
  if (cta === "call" || cta === "contact") return cta === "contact" ? "Contact Business" : "Call Business";
  if (cta === "website") return "Visit Website";
  if (cta === "quote") return "Request a Quote";
  if (cta === "book") return "Book Now";
  if (cta === "tickets") return "Get Tickets";
  if (cta === "shop") return "Shop Now";
  return fallbackWebsite || "Visit Website";
}

function resolveAction(
  cta: ProfileCta,
  ad: Pick<PublicAd, "phone" | "destinationUrl" | "category" | "offerBookingUrl" | "id" | "offerCta">,
  preview: boolean,
  customLabel?: string | null,
): ProfileAction | null {
  const call = phoneHref(ad.phone);
  const website = publicWebsite(ad.destinationUrl);
  const booking = publicWebsite(ad.offerBookingUrl);
  const go = `/go/${ad.id}${preview ? "?preview=1" : ""}`;
  const chosen = cta || (ad.offerCta === "quote" || ad.offerCta === "book" || ad.offerCta === "tickets" || ad.offerCta === "shop" || ad.offerCta === "website" || ad.offerCta === "call" ? ad.offerCta : "");

  if (chosen === "call" || chosen === "contact") {
    if (!call) return null;
    return {
      key: "call",
      label: labelFor(chosen === "contact" ? "contact" : "call", null, customLabel),
      href: call,
      track: "contact_click",
    };
  }
  if (chosen === "book" || chosen === "tickets") {
    if (booking) return { key: chosen, label: labelFor(chosen, null, customLabel), href: booking, external: true, track: "outbound_click" };
    if (website) return { key: chosen, label: labelFor(chosen, null, customLabel), href: go, track: "outbound_click" };
    return null;
  }
  if (chosen === "shop") {
    if (booking) return { key: "shop", label: labelFor("shop", null, customLabel), href: booking, external: true, track: "outbound_click" };
    if (website) return { key: "shop", label: labelFor("shop", null, customLabel), href: go, track: "outbound_click" };
    return null;
  }
  if (chosen === "quote") {
    if (booking) return { key: "quote", label: labelFor("quote", null, customLabel), href: booking, external: true, track: "outbound_click" };
    if (website) return { key: "quote", label: labelFor("quote", null, customLabel), href: go, track: "outbound_click" };
    if (call) return { key: "quote", label: labelFor("quote", null, customLabel), href: call, track: "contact_click" };
    return null;
  }
  if (chosen === "website") {
    if (!website) return null;
    return {
      key: "website",
      label: (customLabel || "").trim() || websiteAction(ad) || "Visit Website",
      href: go,
      track: "outbound_click",
    };
  }

  // Automatic defaults: call + website/quote
  return null;
}

export function profileActions(
  ad: PublicAd & {
    profilePrimaryCta?: ProfileCta;
    profileSecondaryCta?: ProfileCta;
    profilePrimaryLabel?: string;
    profileSecondaryLabel?: string;
  },
  preview = false,
): { primary: ProfileAction | null; secondary: ProfileAction | null } {
  const primaryPref = ad.profilePrimaryCta || "";
  const secondaryPref = ad.profileSecondaryCta || "";
  let primary = resolveAction(primaryPref, ad, preview, ad.profilePrimaryLabel);
  let secondary = resolveAction(secondaryPref, ad, preview, ad.profileSecondaryLabel);

  if (!primaryPref && !primary) {
    const call = phoneHref(ad.phone);
    const website = publicWebsite(ad.destinationUrl);
    const quoteLabel = websiteAction(ad);
    if (call) primary = { key: "call", label: "Call Business", href: call, track: "contact_click" };
    else if (website) {
      primary = {
        key: "website",
        label: quoteLabel || "Visit Website",
        href: `/go/${ad.id}${preview ? "?preview=1" : ""}`,
        track: "outbound_click",
      };
    }
  }

  if (!secondaryPref && !secondary) {
    const call = phoneHref(ad.phone);
    const website = publicWebsite(ad.destinationUrl);
    if (primary?.key !== "call" && call) secondary = { key: "call", label: "Call Business", href: call, track: "contact_click" };
    else if (primary?.key !== "website" && primary?.key !== "quote" && website) {
      secondary = {
        key: "website",
        label: websiteAction(ad) || "Visit Website",
        href: `/go/${ad.id}${preview ? "?preview=1" : ""}`,
        track: "outbound_click",
      };
    }
  }

  if (primary && secondary && primary.href === secondary.href) secondary = null;
  return { primary, secondary };
}

export function profileTheme(ad: Pick<PublicAd, "brandPrimary" | "brandSecondary" | "brandText" | "heroOverlay" | "heroFocalX" | "heroFocalY" | "heroStyle" | "heroImagePath">) {
  const style = heroStyleOf(ad.heroStyle);
  const hasPhoto = style === "photo" && Boolean(ad.heroImagePath);
  const hasCustomBrand = Boolean(ad.brandPrimary && /^#[0-9A-Fa-f]{6}$/.test(ad.brandPrimary.trim()));
  // Prefer each business's brand colours over Last Stop Mail forest-green defaults.
  const resolvedStyle = hasPhoto
    ? ("photo" as const)
    : style === "branded" || (style === "default" && hasCustomBrand)
      ? ("branded" as const)
      : ("default" as const);
  return {
    style: resolvedStyle,
    primary: sanitizeHexColor(ad.brandPrimary, DEFAULT_PRIMARY),
    secondary: sanitizeHexColor(ad.brandSecondary, DEFAULT_SECONDARY),
    text: sanitizeHexColor(ad.brandText, DEFAULT_TEXT),
    overlay: clampOverlay(ad.heroOverlay),
    focalX: clampPercent(ad.heroFocalX),
    focalY: clampPercent(ad.heroFocalY),
    photo: hasPhoto ? mediaUrl(ad.heroImagePath) : "",
  };
}
