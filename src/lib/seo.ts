import type { Metadata } from "next";
import { site } from "./config";

export function absoluteUrl(path: string) {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return new URL(path, base).toString();
}

export function pageMeta(input: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  image?: string;
}): Metadata {
  const image = input.image || "/images/logo.png";
  const url = absoluteUrl(input.path);
  return {
    title: { absolute: input.title },
    description: input.description,
    alternates: { canonical: input.path },
    robots: input.noindex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      title: input.title,
      description: input.description,
      url,
      siteName: site.name,
      locale: "en_CA",
      type: "website",
      images: [{ url: absoluteUrl(image) }],
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: [absoluteUrl(image)],
    },
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: absoluteUrl("/"),
    email: site.inquiriesEmail,
    telephone: site.phoneTel,
    logo: absoluteUrl("/images/logo.png"),
    image: absoluteUrl("/images/logo.png"),
    areaServed: [
      { "@type": "City", name: "Edmonton" },
      { "@type": "City", name: "Calgary" },
      { "@type": "City", name: "St. Albert" },
      { "@type": "AdministrativeArea", name: "Alberta" },
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Edmonton",
      addressRegion: "AB",
      addressCountry: "CA",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer service",
        email: site.inquiriesEmail,
        telephone: site.phoneTel,
        areaServed: "CA",
        availableLanguage: ["English"],
      },
    ],
    sameAs: [],
  };
}

/** Edmonton-based marketing business serving Alberta — not a storefront claim for Calgary. */
export function localBusinessJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: site.name,
    url: absoluteUrl("/"),
    email: site.inquiriesEmail,
    telephone: site.phoneTel,
    image: absoluteUrl("/images/logo.png"),
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Edmonton",
      addressRegion: "AB",
      addressCountry: "CA",
    },
    areaServed: [
      { "@type": "City", name: "Edmonton" },
      { "@type": "City", name: "Calgary" },
      { "@type": "City", name: "St. Albert" },
      { "@type": "AdministrativeArea", name: "Alberta" },
    ],
    knowsAbout: [
      "Direct mail marketing",
      "Flyer distribution",
      "Postcard printing",
      "Canada Post Neighbourhood Mail",
      "Door-to-door delivery",
      "Local business awareness campaigns",
    ],
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: absoluteUrl("/"),
    publisher: { "@type": "Organization", name: site.name, url: absoluteUrl("/") },
    inLanguage: "en-CA",
  };
}

export function serviceJsonLd(input: { name: string; description: string; path: string; serviceType?: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: input.name,
    description: input.description,
    serviceType: input.serviceType || input.name,
    url: absoluteUrl(input.path),
    provider: {
      "@type": "Organization",
      name: site.name,
      url: absoluteUrl("/"),
      address: {
        "@type": "PostalAddress",
        addressLocality: "Edmonton",
        addressRegion: "AB",
        addressCountry: "CA",
      },
    },
    areaServed: ["Edmonton", "Calgary", "St. Albert", "Alberta"],
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export function itemListJsonLd(input: { name: string; path: string; items: { name: string; path: string }[] }) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: input.name,
    url: absoluteUrl(input.path),
    itemListElement: input.items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  };
}

/** Participating advertiser — distinct from Last Stop Mail as the publisher. */
export function participatingBusinessJsonLd(input: {
  name: string;
  description?: string | null;
  path: string;
  category?: string | null;
  phone?: string | null;
  website?: string | null;
  image?: string | null;
  neighbourhood?: string | null;
  offer?: {
    headline: string;
    description?: string | null;
    url: string;
    validThrough?: string | null;
  } | null;
}) {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: input.name,
    description: input.description || undefined,
    url: absoluteUrl(input.path),
    image: input.image ? absoluteUrl(input.image) : undefined,
    telephone: input.phone || undefined,
    sameAs: input.website ? [input.website] : undefined,
    areaServed: input.neighbourhood
      ? { "@type": "Place", name: input.neighbourhood }
      : undefined,
    additionalType: input.category || undefined,
    publisher: {
      "@type": "Organization",
      name: site.name,
      url: absoluteUrl("/"),
    },
  };
  if (input.offer?.headline) {
    data.makesOffer = {
      "@type": "Offer",
      name: input.offer.headline,
      description: input.offer.description || undefined,
      url: absoluteUrl(input.offer.url),
      validThrough: input.offer.validThrough || undefined,
      seller: { "@type": "LocalBusiness", name: input.name },
    };
  }
  return data;
}
