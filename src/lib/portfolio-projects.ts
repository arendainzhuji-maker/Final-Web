import { editionHref, isExampleDestination } from "@/lib/communities";
import type { ContentItem } from "@/lib/content";
import { formatMonth } from "@/lib/format";
import { mediaPublicUrl } from "@/lib/storage";
import type { PublicAd, PublicCampaign } from "@/lib/types";

export type PortfolioStatus = "Upcoming" | "In Progress" | "Completed";

export type PortfolioProject = {
  id: string;
  slug: string;
  title: string;
  city: string;
  neighbourhoods: string;
  date: string;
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

function normalizeStatus(value: string | undefined, fallback: PortfolioStatus): PortfolioStatus {
  const raw = (value || "").trim().toLowerCase();
  if (raw.includes("upcoming") || raw.includes("prepar")) return "Upcoming";
  if (raw.includes("progress") || raw.includes("published") || raw.includes("live") || raw.includes("active")) {
    return "In Progress";
  }
  if (raw.includes("complete") || raw.includes("archiv") || raw.includes("done")) return "Completed";
  return fallback;
}

function editionStatus(campaign: PublicCampaign): PortfolioStatus {
  if (campaign.status === "archived") return "Completed";
  if (campaign.status === "draft") return "In Progress";
  if (campaign.startsOn) {
    const start = campaign.startsOn.slice(0, 10);
    const today = new Date().toISOString().slice(0, 10);
    if (start > today) return "Upcoming";
  }
  return "In Progress";
}

function participatingAds(ads: PublicAd[]) {
  return ads.filter(
    (ad) => ad.name && !ad.placeholder && !ad.placeholderArt && !isExampleDestination(ad.destinationUrl || ""),
  );
}

export function studioPortfolioProjects(items: ContentItem[]): PortfolioProject[] {
  return items
    .filter((item) => item.kind === "project" && item.published)
    .map((project) => {
      const status = normalizeStatus(project.meta.campaignStatus, project.meta.quantityKind === "completed" ? "Completed" : "In Progress");
      const businesses = project.meta.businesses || project.meta.services || "";
      const countMatch = businesses.match(/(\d+)/);
      return {
        id: project.id,
        slug: project.id,
        title: project.title,
        city: project.meta.community || "",
        neighbourhoods: project.meta.community || project.subtitle || "",
        date: project.meta.date || "",
        households: project.meta.quantity || "",
        businesses,
        businessCount: countMatch ? Number(countMatch[1]) : null,
        status,
        deliveryMethod: project.meta.deliveryMethod || "",
        description: project.body || "",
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
      const communitiesRaw = String(edition.campaign.communities || "").trim();
      const communitiesLookLikePlaces =
        Boolean(communitiesRaw) &&
        communitiesRaw.length < 140 &&
        !/^(featuring|explore|discover|hello)\b/i.test(communitiesRaw);
      const neighbourhoodParts = [
        edition.campaign.city ? edition.campaign.neighbourhood : "",
        communitiesLookLikePlaces ? communitiesRaw : "",
      ]
        .flatMap((value) => String(value || "").split(/[·|]/).map((part) => part.trim()))
        .filter(Boolean)
        .filter((value, index, list) => list.findIndex((item) => item.toLowerCase() === value.toLowerCase()) === index)
        .filter((value) => value.toLowerCase() !== city.toLowerCase());
      const neighbourhoods = neighbourhoodParts.join(" · ");
      return {
        id: edition.campaign.id,
        slug: edition.campaign.slug,
        title: edition.campaign.name,
        city,
        neighbourhoods,
        date: formatMonth(edition.campaign.startsOn) || "",
        households: edition.campaign.distributionQty || "",
        businesses: ads.length > 0 ? `${ads.length} participating ${ads.length === 1 ? "business" : "businesses"}` : "",
        businessCount: ads.length > 0 ? ads.length : null,
        status: editionStatus(edition.campaign),
        deliveryMethod: "",
        description: edition.campaign.summary || "",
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

const statusRank: Record<PortfolioStatus, number> = {
  "In Progress": 0,
  Upcoming: 1,
  Completed: 2,
};

/** Newest in-progress campaigns first; keeps Calgary Edition 01 ahead of older published editions. */
export function sortPortfolioProjects(projects: PortfolioProject[]) {
  return [...projects].sort((a, b) => {
    const statusDiff = statusRank[a.status] - statusRank[b.status];
    if (statusDiff !== 0) return statusDiff;
    const aCalgary = /calgary/i.test(a.title) || /calgary/i.test(a.city) ? 0 : 1;
    const bCalgary = /calgary/i.test(b.title) || /calgary/i.test(b.city) ? 0 : 1;
    if (aCalgary !== bCalgary) return aCalgary - bCalgary;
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
