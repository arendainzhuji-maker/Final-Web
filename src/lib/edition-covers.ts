import { communitySlugFor, editionHref } from "@/lib/communities";
import { mediaPublicUrl } from "@/lib/media-url";
import type { PublicAd, PublicCampaign } from "@/lib/types";

export type EditionCoverTheme = "rosenthal" | "glastonbury" | "st-albert" | "calgary";

export type EditionCoverDef = {
  id: string;
  communitySlug: string;
  title: string;
  editionLabel: string;
  neighbourhoods: string[];
  theme: EditionCoverTheme;
  city: string;
};

/** Curated community edition covers shown on /local. Neighbourhood lists are planned coverage, not claimed businesses. */
export const editionCoverDefs: EditionCoverDef[] = [
  {
    id: "calgary",
    communitySlug: "calgary",
    title: "Calgary",
    editionLabel: "Community Edition",
    neighbourhoods: ["Upper Mount Royal", "Elbow Park", "Britannia"],
    theme: "calgary",
    city: "Calgary",
  },
  {
    id: "edmonton-01",
    communitySlug: "edmonton",
    title: "Edmonton",
    editionLabel: "Community Edition",
    neighbourhoods: ["Rosenthal", "Secord", "Webber Greens"],
    theme: "rosenthal",
    city: "Edmonton",
  },
  {
    id: "edmonton-02",
    communitySlug: "edmonton",
    title: "Edmonton",
    editionLabel: "Community Edition",
    neighbourhoods: ["Edgemont", "The Hamptons", "Grandview"],
    theme: "glastonbury",
    city: "Edmonton",
  },
  {
    id: "st-albert",
    communitySlug: "st-albert",
    title: "St. Albert",
    editionLabel: "Community Edition",
    neighbourhoods: ["Erin Ridge", "Deer Ridge", "Oakmont"],
    theme: "st-albert",
    city: "St. Albert",
  },
];

export type BoundEditionCover = EditionCoverDef & {
  href: string | null;
  status: "open" | "coming-soon" | "archived";
  campaign: PublicCampaign | null;
  coverImage: string | null;
  featuredNeighbourhoods: string[];
};

/** Public /local showcase while directories stay gated — no campaign mutation. */
export function comingSoonEditionCovers(): BoundEditionCover[] {
  return editionCoverDefs.map((def) => ({
    ...def,
    href: null,
    status: "coming-soon" as const,
    campaign: null,
    coverImage: null,
    featuredNeighbourhoods: def.neighbourhoods,
  }));
}

function haystack(campaign: PublicCampaign) {
  return `${campaign.slug} ${campaign.name} ${campaign.neighbourhood} ${campaign.communities}`.toLowerCase();
}

function scoreMatch(def: EditionCoverDef, campaign: PublicCampaign) {
  const slug = communitySlugFor(campaign.slug, campaign.neighbourhood);
  if (slug !== def.communitySlug && communitySlugFor(campaign.slug, campaign.city || campaign.neighbourhood) !== def.communitySlug) {
    return -1;
  }
  const text = haystack(campaign);
  let score = 10;
  if (def.id === "edmonton-01") {
    if (/edition[- ]?0?1\b|\bwe[- ]?01\b|rosenthal|secord|webber|potter/.test(text)) score += 40;
    if (/edition[- ]?0?2\b|glastonbury|hamptons|edgemont|grange|grandview/.test(text)) score -= 30;
  }
  if (def.id === "edmonton-02") {
    if (/edition[- ]?0?2\b|\bwe[- ]?02\b|glastonbury|hamptons|edgemont|grange|grandview/.test(text)) score += 40;
    if (/edition[- ]?0?1\b|rosenthal|secord|webber|potter/.test(text)) score -= 30;
  }
  if (def.id === "calgary") {
    if (/calgary|mount royal|elbow park|britannia/.test(text)) score += 40;
  }
  for (const place of def.neighbourhoods) {
    if (text.includes(place.toLowerCase())) score += 8;
  }
  return score;
}

function neighbourhoodsFor(def: EditionCoverDef, campaign: PublicCampaign | null, communityNeighbourhoods: string) {
  if (def.neighbourhoods.length) return def.neighbourhoods;
  if (campaign?.communities?.trim()) {
    const listed = campaign.communities
      .replace(/^featuring\s+/i, "")
      .replace(/local businesses in/i, "")
      .split(/[,&]| and /i)
      .map((part) => part.replace(/[.:]+$/g, "").trim())
      .filter(Boolean);
    if (listed.length) return listed;
  }
  if (communityNeighbourhoods.trim()) {
    return communityNeighbourhoods
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
  }
  return [];
}

export function bindEditionCovers(
  campaigns: { campaign: PublicCampaign; ads?: PublicAd[] }[],
  communityNeighbourhoods: Record<string, string> = {},
): BoundEditionCover[] {
  const used = new Set<string>();
  return editionCoverDefs.map((def) => {
    const ranked = campaigns
      .map((entry) => ({ entry, score: scoreMatch(def, entry.campaign) }))
      .filter((row) => row.score >= 10 && !used.has(row.entry.campaign.id))
      .sort((a, b) => b.score - a.score);
    const match = ranked[0]?.entry || null;
    if (match) used.add(match.campaign.id);
    const featuredNeighbourhoods = neighbourhoodsFor(def, match?.campaign || null, communityNeighbourhoods[def.communitySlug] || "");
    if (!match) {
      return {
        ...def,
        href: null,
        status: "coming-soon" as const,
        campaign: null,
        coverImage: null,
        featuredNeighbourhoods,
      };
    }
    const archived = match.campaign.status === "archived";
    const hasPublicAds = !match.ads || match.ads.some((ad) => !ad.placeholder);
    return {
      ...def,
      href: hasPublicAds ? editionHref(match.campaign.slug, match.campaign.neighbourhood) : null,
      status: !hasPublicAds ? ("coming-soon" as const) : archived ? ("archived" as const) : ("open" as const),
      campaign: match.campaign,
      coverImage: match.campaign.coverPath ? mediaPublicUrl(match.campaign.coverPath) : null,
      featuredNeighbourhoods,
    };
  });
}

export function defaultHotspots(): { side: "front" | "back"; position: number; x: number; y: number; w: number; h: number }[] {
  const cells: { side: "front" | "back"; position: number; x: number; y: number; w: number; h: number }[] = [];
  for (const side of ["front", "back"] as const) {
    const base = side === "front" ? 1 : 7;
    for (let index = 0; index < 6; index += 1) {
      const col = index % 3;
      const row = Math.floor(index / 3);
      cells.push({
        side,
        position: base + index,
        x: 4 + col * 32,
        y: 18 + row * 38,
        w: 28,
        h: 34,
      });
    }
  }
  return cells;
}
