import { editionHref, isExampleDestination } from "@/lib/communities";
import type { ContentItem } from "@/lib/content";
import { formatMonth, todayInEdmonton } from "@/lib/format";
import { mediaPublicUrl } from "@/lib/media-url";
import type { PublicAd, PublicCampaign } from "@/lib/types";

export type PortfolioStatus = "In Development" | "In Progress" | "Past Project";

export type PortfolioProject = {
  id: string;
  slug: string;
  title: string;
  city: string;
  neighbourhoods: string;
  date: string;
  sortKey: string;
  households: string;
  businesses: string;
  businessCount: number | null;
  status: PortfolioStatus;
  deliveryMethod: string;
  description: string;
  href: string;
  localHref: string;
  frontImage: string | null;
  backImage: string | null;
  photos: string[];
  source: "studio" | "edition";
};

const MONTHS: Record<string, string> = {
  january: "01",
  february: "02",
  march: "03",
  april: "04",
  may: "05",
  june: "06",
  july: "07",
  august: "08",
  september: "09",
  october: "10",
  november: "11",
  december: "12",
};

const SEASONS: Record<string, string> = {
  spring: "04",
  summer: "07",
  fall: "10",
  autumn: "10",
  winter: "01",
};

const GENERIC_SUMMARY =
  /explore special offers|discover (the )?local|hello from your|featured in your .+ edition|currently in development/i;

function mediaUrl(filename: string | null | undefined) {
  return filename ? mediaPublicUrl(filename) : null;
}

function parsePhotos(value: string | undefined) {
  if (!value) return [];
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => mediaUrl(item))
    .filter((item): item is string => Boolean(item));
}

/** Best-effort YYYY-MM-DD for newest→oldest sorting. Empty sorts last. */
export function portfolioSortKey(label: string | null | undefined, fallbackIso?: string | null) {
  if (fallbackIso && /^\d{4}-\d{2}-\d{2}/.test(fallbackIso)) return fallbackIso.slice(0, 10);
  const text = String(label || "").trim();
  if (!text) return "";
  if (/^\d{4}-\d{2}-\d{2}/.test(text)) return text.slice(0, 10);

  const season = text.match(/\b(spring|summer|fall|autumn|winter)\s+(\d{4})\b/i);
  if (season) {
    const month = SEASONS[season[1].toLowerCase()] || "06";
    return `${season[2]}-${month}-01`;
  }

  const monthYear = text.match(
    /\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{4})\b/i,
  );
  if (monthYear) {
    return `${monthYear[2]}-${MONTHS[monthYear[1].toLowerCase()] || "01"}-01`;
  }

  const yearOnly = text.match(/\b(20\d{2})\b/);
  if (yearOnly) return `${yearOnly[1]}-06-01`;
  return "";
}

function normalizeStatus(value: string | undefined, fallback: PortfolioStatus): PortfolioStatus {
  const raw = (value || "").trim().toLowerCase();
  if (raw.includes("upcoming") || raw.includes("prepar") || raw.includes("development")) return "In Development";
  if (raw.includes("complete") || raw.includes("archiv") || raw.includes("done") || raw.includes("past")) {
    return "Past Project";
  }
  if (raw.includes("progress") || raw.includes("published") || raw.includes("live") || raw.includes("active")) {
    return "In Progress";
  }
  return fallback;
}

function statusFromDates(status: PortfolioStatus, sortKey: string): PortfolioStatus {
  if (status === "Past Project" || !sortKey) return status;
  const today = todayInEdmonton();
  if (sortKey > today && status === "In Progress") return "In Development";
  return status;
}

export function editionStatus(campaign: PublicCampaign): PortfolioStatus {
  const today = todayInEdmonton();
  const start = campaign.startsOn?.slice(0, 10) || "";
  const end = campaign.endsOn?.slice(0, 10) || "";

  if (campaign.status === "archived") return "Past Project";
  if (campaign.status === "draft") return "In Development";

  if (end && end < today) return "Past Project";
  if (start && start > today) return "In Development";
  if (end && end >= today) return "In Progress";
  // Published with a past start and no end date: mailing already ran.
  if (start && start < today && !end) return "Past Project";
  return "In Progress";
}

function participatingAds(ads: PublicAd[]) {
  return ads.filter(
    (ad) => ad.name && !ad.placeholder && !ad.placeholderArt && !isExampleDestination(ad.destinationUrl || ""),
  );
}

function splitCityAreas(community: string, subtitle: string) {
  const parts = community
    .split("·")
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return { city: parts[0], neighbourhoods: parts.slice(1).join(" · ") || subtitle };
  }
  return { city: community || "", neighbourhoods: subtitle || community };
}

/** Pull place names out of marketing lines like "Featuring local businesses in Erin Ridge..." */
export function cleanNeighbourhoods(raw: string, city = "") {
  let text = String(raw || "").trim();
  if (!text) return "";
  const featuring = text.match(/^featuring\s+(?:local\s+businesses\s+in\s+)?(.+?)\.?$/i);
  if (featuring) text = featuring[1].trim();
  text = text.replace(/^(?:in|across|for)\s+/i, "").trim();
  if (city && text.toLowerCase() === city.toLowerCase()) return "";
  return text;
}

function householdPhrase(quantity: string) {
  const match = quantity.match(/([\d,]+)\s*(homes|households)?/i);
  if (!match) return "";
  const count = match[1];
  return `${count} households`;
}

export function portfolioDescription(input: {
  description: string;
  city: string;
  neighbourhoods: string;
  households?: string;
  status: PortfolioStatus;
}) {
  const raw = input.description.trim().replace(/\s+/g, " ");
  if (raw && !GENERIC_SUMMARY.test(raw)) {
    if (raw.length <= 140) return raw;
    return `${raw.slice(0, 137).replace(/\s+\S*$/, "").trim()}…`;
  }

  const homes = householdPhrase(input.households || "");
  const place = input.city || input.neighbourhoods;
  const areas = input.neighbourhoods || input.city;

  if (homes && place) {
    return `Connecting local businesses with ${homes} across ${place}.`;
  }

  if (input.status === "In Development") {
    return areas
      ? `Connecting local businesses with neighbourhoods across ${place || areas}.`
      : "A shared postcard campaign currently in development.";
  }

  if (input.status === "Past Project") {
    if (place) return `Showcasing local businesses across ${place}.`;
    return "Helping homeowners discover businesses within their community.";
  }

  return place
    ? `Bringing local businesses and neighbourhoods together across ${place}.`
    : "Bringing local businesses and neighbourhoods together.";
}

function businessLabel(count: number) {
  return `${count} ${count === 1 ? "business" : "businesses"}`;
}

export function studioPortfolioProjects(items: ContentItem[]): PortfolioProject[] {
  return items
    .filter((item) => item.kind === "project" && item.published)
    .map((project) => {
      const { city, neighbourhoods } = splitCityAreas(project.meta.community || "", project.subtitle || "");
      const date = project.meta.date || "";
      const sortKey = portfolioSortKey(date);
      const status = statusFromDates(
        normalizeStatus(
          project.meta.campaignStatus,
          project.meta.quantityKind === "completed" ? "Past Project" : "In Progress",
        ),
        sortKey,
      );
      const businesses = project.meta.businesses || project.meta.services || "";
      const countMatch = businesses.match(/(\d+)/);
      const areas = cleanNeighbourhoods(neighbourhoods, city);
      const households = project.meta.quantity || "";
      return {
        id: project.id,
        slug: project.id,
        title: project.title,
        city,
        neighbourhoods: areas,
        date,
        sortKey,
        households,
        businesses,
        businessCount: countMatch ? Number(countMatch[1]) : null,
        status,
        deliveryMethod: project.meta.deliveryMethod || "",
        description: portfolioDescription({
          description: project.body || "",
          city,
          neighbourhoods: areas,
          households,
          status,
        }),
        href: `/community-projects/${project.id}`,
        localHref: project.meta.editionLink || "",
        frontImage: mediaUrl(project.imagePath),
        backImage: mediaUrl(project.meta.backImage),
        photos: parsePhotos(project.meta.photos),
        source: "studio" as const,
      };
    });
}

export function editionPortfolioProjects(
  editions: { campaign: PublicCampaign; ads: PublicAd[] }[],
  excludeSlugs: Set<string>,
): PortfolioProject[] {
  return editions
    .filter((edition) => !excludeSlugs.has(edition.campaign.slug))
    .map((edition) => {
      const ads = participatingAds(edition.ads);
      const withArt = ads.filter((ad) => Boolean(ad.imagePath));
      const front =
        mediaUrl(edition.campaign.frontArtPath) ||
        mediaUrl(edition.campaign.coverPath) ||
        (withArt[0] ? mediaUrl(withArt[0].imagePath) : null);
      const back = mediaUrl(edition.campaign.backArtPath);
      const localHref = editionHref(edition.campaign.slug, edition.campaign.neighbourhood);
      const city = edition.campaign.city || edition.campaign.neighbourhood || "";
      const communitiesRaw = cleanNeighbourhoods(String(edition.campaign.communities || ""), city);
      const neighbourhoodParts = [
        edition.campaign.city ? edition.campaign.neighbourhood : "",
        communitiesRaw,
      ]
        .flatMap((value) => String(value || "").split(/[·|]/).map((part) => part.trim()))
        .filter(Boolean)
        .filter((value, index, list) => list.findIndex((item) => item.toLowerCase() === value.toLowerCase()) === index)
        .filter((value) => value.toLowerCase() !== city.toLowerCase());
      const neighbourhoods = neighbourhoodParts.join(" · ");
      const status = editionStatus(edition.campaign);
      const date = formatMonth(edition.campaign.startsOn) || "";
      const sortKey = portfolioSortKey(date, edition.campaign.startsOn || edition.campaign.endsOn);
      const households = edition.campaign.distributionQty || "";
      return {
        id: edition.campaign.id,
        slug: edition.campaign.slug,
        title: edition.campaign.name,
        city,
        neighbourhoods,
        date,
        sortKey,
        households,
        businesses: ads.length > 0 ? businessLabel(ads.length) : "",
        businessCount: ads.length > 0 ? ads.length : null,
        status,
        deliveryMethod: "",
        description: portfolioDescription({
          description: edition.campaign.summary || "",
          city,
          neighbourhoods,
          households,
          status,
        }),
        href: `/community-projects/${edition.campaign.id}`,
        localHref,
        frontImage: front,
        backImage: back,
        photos: [],
        source: "edition" as const,
      };
    })
    // Keep editions that have meaningful public info; never invent stats.
    .filter((item) => item.frontImage || item.backImage || item.businesses || item.localHref || item.description);
}

export function mergePortfolioProjects(studio: PortfolioProject[], editions: PortfolioProject[]) {
  const byTitle = new Map<string, PortfolioProject>();
  for (const item of [...studio, ...editions]) {
    const key = item.title.trim().toLowerCase();
    if (!byTitle.has(key)) byTitle.set(key, item);
  }
  return sortPortfolioProjects(Array.from(byTitle.values()));
}

/** Newest campaigns first. */
export function sortPortfolioProjects(projects: PortfolioProject[]) {
  return [...projects].sort((a, b) => {
    const aKey = a.sortKey || "";
    const bKey = b.sortKey || "";
    if (aKey && bKey && aKey !== bKey) return bKey.localeCompare(aKey);
    if (aKey && !bKey) return -1;
    if (!aKey && bKey) return 1;
    return a.title.localeCompare(b.title);
  });
}

export function findPortfolioProject(
  id: string,
  studio: PortfolioProject[],
  editions: PortfolioProject[],
) {
  return [...studio, ...editions].find((item) => item.id === id || item.slug === id) || null;
}
