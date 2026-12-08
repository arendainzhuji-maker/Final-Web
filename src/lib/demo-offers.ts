import type { ResidentAd } from "@/lib/db";

export type DemoKind = "clean" | "heat" | "fit" | "market" | "dental" | "cafe";

export type DemoAd = ResidentAd & { demonstration: true; illustration: DemoKind; previewHost?: string; promoImage?: string };

const samples: {
  id: string;
  name: string;
  category: string;
  offerHeadline: string | null;
  description: string;
  illustration: DemoKind;
  position: number;
  offerCode?: string;
  offerDetails?: string;
  offerInstructions?: string;
  offerTerms?: string;
  phone?: string;
  previewHost?: string;
  promoImage?: string;
  exclusive?: boolean;
}[] = [
  {
    id: "demo-cleaning",
    name: "Sample Home Cleaning",
    category: "Home services",
    offerHeadline: "$50 Off\nYour first home cleaning.",
    description: "Discover more about the people, services and business behind this neighbourhood offer.",
    offerDetails: "Enjoy a professionally cleaned home while supporting a local business in your neighbourhood.",
    offerInstructions: "Mention Last Stop Mail when booking your service or use the promotional code below.",
    offerCode: "LOCAL50",
    offerTerms: "Offer terms and expiration date, when applicable.",
    phone: "(780) 555-0142",
    previewHost: "goldenelitedeco.com",
    promoImage: "/images/demo-home-cleaning.jpg",
    exclusive: true,
    illustration: "clean",
    position: 1,
  },
  {
    id: "demo-heating",
    name: "Sample Heating Co.",
    category: "Home services",
    offerHeadline: "Special offer",
    description: "Furnace cleaning services. Demonstration only.",
    illustration: "heat",
    position: 2,
  },
  {
    id: "demo-fitness",
    name: "Sample Fitness Studio",
    category: "Fitness",
    offerHeadline: "Free assessment",
    description: "Start your fitness journey. Demonstration only.",
    illustration: "fit",
    position: 3,
  },
  {
    id: "demo-market",
    name: "Sample Market",
    category: "Grocery",
    offerHeadline: null,
    description: "A neighbourhood market spotlight. Demonstration only.",
    illustration: "market",
    position: 4,
  },
  {
    id: "demo-dental",
    name: "Sample Dental",
    category: "Health",
    offerHeadline: null,
    description: "A local dental spotlight. Demonstration only.",
    illustration: "dental",
    position: 5,
  },
  {
    id: "demo-cafe",
    name: "Sample Cafe",
    category: "Dining",
    offerHeadline: "Afternoon pastry",
    description: "With any drink. Demonstration only.",
    offerCode: "SAMPLE",
    illustration: "cafe",
    position: 6,
  },
];

export function demonstrationAds(community?: { slug: string; name: string; city: string }): DemoAd[] {
  const place = community || { slug: "st-albert", name: "St. Albert", city: "St. Albert" };
  return samples.map((sample) => ({
    id: sample.id,
    name: sample.name,
    imagePath: "",
    imageMime: "image/svg+xml",
    imageWidth: 800,
    imageHeight: 640,
    position: sample.position,
    category: sample.category,
    offerHeadline: sample.offerHeadline,
    offerDetails: sample.offerDetails || (sample.offerHeadline ? sample.description : null),
    offerInstructions: sample.offerInstructions || (sample.offerHeadline ? "Show this page and mention Last Stop Mail. Demonstration only." : null),
    offerCta: sample.offerCode && sample.id === "demo-cleaning" ? "claim" : sample.offerCode ? "code" : "",
    offerBookingUrl: null,
    offerRedemption: sample.offerHeadline ? "mention code" : "",
    offerCode: sample.offerCode || null,
    offerTerms: sample.offerTerms || "Demonstration layout only. This is not a real offer and cannot be redeemed.",
    exclusiveKind: sample.exclusive ? "resident" : null,
    offerExpiresOn: sample.id === "demo-heating" ? "2020-01-01" : null,
    offerStartsOn: null,
    offerExpired: sample.id === "demo-heating",
    description: sample.description,
    phone: sample.phone || null,
    contactEmail: null,
    destinationUrl: "https://example.com/demonstration",
    logoPath: null,
    logoMime: null,
    instagram: null,
    facebook: null,
    placeholder: false,
    placeholderArt: true,
    services: sample.category,
    heroStyle: "default" as const,
    heroImagePath: null,
    heroImageMime: null,
    heroFocalX: 50,
    heroFocalY: 50,
    heroOverlay: 0.55,
    brandPrimary: "",
    brandSecondary: "",
    brandText: "",
    profilePrimaryCta: "" as const,
    profileSecondaryCta: "" as const,
    profilePrimaryLabel: "",
    profileSecondaryLabel: "",
    tagline: "",
    adUnits: 1 as const,
    communityName: place.name,
    communitySlug: place.slug,
    city: place.city,
    campaignId: "demo",
    area: "Demonstration preview",
    demonstration: true,
    illustration: sample.illustration,
    previewHost: sample.previewHost,
    promoImage: sample.promoImage,
  }));
}

export function demonstrationAd(id: string) {
  return demonstrationAds().find((ad) => ad.id === id) || null;
}
