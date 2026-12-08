export const communities = [
  {
    slug: "st-albert",
    name: "St. Albert",
    neighbourhoods: ["Deer Ridge", "Erin Ridge", "Oakmont", "Woodlands"],
  },
  {
    slug: "west-edmonton",
    name: "West Edmonton",
    neighbourhoods: [
      "Rosenthal",
      "Secord",
      "Webber Greens",
      "Potter Greens",
      "Glastonbury",
      "The Grange",
      "The Hamptons",
      "Edgemont",
    ],
  },
  {
    slug: "edmonton",
    name: "Edmonton",
    neighbourhoods: [
      "West Edmonton",
      "Rosenthal",
      "Secord",
      "Webber Greens",
      "Potter Greens",
      "Glastonbury",
      "Edgemont",
      "The Grange",
      "The Hamptons",
    ],
  },
  {
    slug: "calgary",
    name: "Calgary",
    neighbourhoods: ["Upper Mount Royal", "Elbow Park", "Britannia"],
  },
] as const;

export type Community = (typeof communities)[number];

export function communityFor(slug: string, neighbourhood: string) {
  return (
    communities.find((community) => slug.startsWith(`${community.slug}-`)) ||
    communities.find((community) => community.name.toLowerCase() === neighbourhood.trim().toLowerCase()) ||
    null
  );
}

const reservedSlugs = new Set(["business", "admin", "api", "offers", "offer", "quote", "local", "saved"]);

export function communitySlugFor(slug: string, neighbourhood: string) {
  const known = [...communities].sort((a, b) => b.slug.length - a.slug.length);
  const match = known.find((community) => slug === community.slug || slug.startsWith(`${community.slug}-`));
  if (match) return match.slug;
  const fromName = neighbourhood
    .toLowerCase()
    .normalize("NFKD")
    .replace(/['’]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  if (fromName && !reservedSlugs.has(fromName)) return fromName;
  return "community";
}

export function editionHref(slug: string, neighbourhood: string) {
  const community = communitySlugFor(slug, neighbourhood);
  const edition = slug.startsWith(`${community}-`) ? slug.slice(community.length + 1) : slug;
  return `/local/${community}/${edition || slug}`;
}

export function isExampleDestination(url: string) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    return host === "example.com" || host === "example.org" || host === "example.net";
  } catch {
    return false;
  }
}

export function campaignSlug(community: string, edition: string) {
  return `${community}-${edition}`;
}
