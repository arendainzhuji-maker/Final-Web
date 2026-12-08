import { isExampleDestination } from "./communities";
import { isSafeHttpUrl } from "./http";
import type { PublicAd } from "./types";

export type OfferCta = PublicAd["offerCta"];

const labels: Record<Exclude<OfferCta, "">, string> = {
  claim: "Claim Offer",
  call: "Call Business",
  quote: "Request a Quote",
  book: "Book Now",
  website: "Visit Website",
  shop: "Shop Now",
  tickets: "Get Tickets",
  code: "Copy Coupon Code",
};

export type OfferButton = {
  cta: Exclude<OfferCta, "">;
  label: string;
  href?: string;
  external?: boolean;
  copy?: boolean;
  scroll?: boolean;
  preview?: boolean;
  track: "contact_click" | "outbound_click" | "code_copy" | null;
};

export function phoneHref(phone: string | null) {
  const digits = (phone || "").replace(/[^\d+]/g, "");
  return digits.replace(/\D/g, "").length >= 10 ? `tel:${digits}` : "";
}

export function publicWebsite(url: string | null) {
  return url && isSafeHttpUrl(url) && !isExampleDestination(url) ? url : "";
}

const quoteCategories = new Set(["Home services", "Professional", "Automotive"]);

/** Server-safe CTA label for outbound website links. */
export function websiteAction(ad: Pick<PublicAd, "destinationUrl" | "category">) {
  if (!publicWebsite(ad.destinationUrl)) return null;
  if (quoteCategories.has(ad.category)) return "Request a Quote";
  return "Visit Website";
}

export function offerButton(ad: PublicAd, placementId: string): OfferButton | null {
  const phone = phoneHref(ad.phone);
  const website = publicWebsite(ad.destinationUrl);
  const booking = publicWebsite(ad.offerBookingUrl);
  const code = ad.offerCode || "";
  const go = `/go/${placementId}`;

  function ready(cta: Exclude<OfferCta, "">): OfferButton | null {
    if (cta === "call") return phone ? { cta, label: labels.call, href: phone, track: "contact_click" } : null;
    if (cta === "code") return code ? { cta, label: labels.code, copy: true, track: "code_copy" } : null;
    if (cta === "book" || cta === "tickets") return booking ? { cta, label: labels[cta], href: booking, external: true, track: "outbound_click" } : null;
    if (cta === "shop" || cta === "claim") {
      if (booking) return { cta, label: labels[cta], href: booking, external: true, track: "outbound_click" };
      if (cta === "shop" && website) return { cta, label: labels.shop, href: go, track: "outbound_click" };
      if (cta === "claim" && code) return { cta, label: labels.claim, copy: true, track: "code_copy" };
      return null;
    }
    if (cta === "quote") {
      if (booking) return { cta, label: labels.quote, href: booking, external: true, track: "outbound_click" };
      if (website) return { cta, label: labels.quote, href: go, track: "outbound_click" };
      if (phone) return { cta, label: labels.quote, href: phone, track: "contact_click" };
      return null;
    }
    if (cta === "website") return website ? { cta, label: labels.website, href: go, track: "outbound_click" } : null;
    return null;
  }

  if (ad.offerCta) return ready(ad.offerCta);
  if (code) return ready("code");
  if (phone) return ready("call");
  if (website) return ready("website");
  return null;
}

const editorial: Record<Exclude<OfferCta, "">, string> = {
  claim: "Claim this offer",
  call: "Call this business",
  quote: "Request a quote",
  book: "Book now",
  website: "Visit business website",
  shop: "Shop now",
  tickets: "Get tickets",
  code: "Copy coupon code",
};

export function offerPresentation(ad: PublicAd, placementId: string, previewHost = "") {
  const phone = phoneHref(ad.phone);
  const website = publicWebsite(ad.destinationUrl);
  const booking = publicWebsite(ad.offerBookingUrl);
  const code = ad.offerCode || "";
  const go = `/go/${placementId}`;
  const cta = ad.offerCta || (code ? "code" : phone ? "call" : website ? "website" : "");
  let primary: OfferButton | null = null;

  if (cta === "call" && phone) primary = { cta, label: editorial.call, href: phone, track: "contact_click" };
  else if (cta === "code" && code) primary = { cta, label: editorial.code, copy: true, track: "code_copy" };
  else if ((cta === "book" || cta === "tickets") && booking) primary = { cta, label: editorial[cta], href: booking, external: true, track: "outbound_click" };
  else if (cta === "shop" && (booking || website)) primary = booking
    ? { cta, label: editorial.shop, href: booking, external: true, track: "outbound_click" }
    : { cta, label: editorial.shop, href: go, track: "outbound_click" };
  else if (cta === "quote" && (booking || website || phone)) primary = booking
    ? { cta, label: editorial.quote, href: booking, external: true, track: "outbound_click" }
    : website
      ? { cta, label: editorial.quote, href: go, track: "outbound_click" }
      : { cta, label: editorial.quote, href: phone, track: "contact_click" };
  else if (cta === "website" && website) primary = { cta, label: editorial.website, href: go, track: "outbound_click" };
  else if (cta === "claim") primary = booking
    ? { cta, label: editorial.claim, href: booking, external: true, track: "outbound_click" }
    : { cta, label: editorial.claim, href: "#redeem", scroll: true, track: null };

  let secondary: OfferButton | null = null;
  if (primary?.cta !== "website" && primary?.cta !== "shop") {
    if (website) secondary = { cta: "website", label: "Visit business website", href: go, track: "outbound_click" };
    else if (previewHost) secondary = { cta: "website", label: "Visit business website", preview: true, track: null };
    else if (phone && primary?.cta !== "call") secondary = { cta: "call", label: "Contact business", href: phone, track: "contact_click" };
  }

  const host = previewHost || (website ? new URL(website).hostname.replace(/^www\./, "") : "");
  return { primary, secondary, host };
}

export function redemptionNotes(ad: PublicAd) {
  const selected = new Set(ad.offerRedemption.split(" ").filter(Boolean));
  const notes: string[] = [];
  if (ad.offerInstructions) notes.push(ad.offerInstructions);
  if (selected.has("mention")) notes.push("Mention Last Stop Mail when you contact the business.");
  if (selected.has("instore")) notes.push("Show this offer on your phone when you are in the store.");
  if (selected.has("code") && ad.offerCode) notes.push("Copy the promotional code and give it to the business.");
  if (selected.has("external") && publicWebsite(ad.offerBookingUrl)) notes.push("Continue on the business booking or checkout page.");
  if (selected.has("contact") && ad.phone) notes.push("Contact the business directly to use this offer.");
  return notes;
}
