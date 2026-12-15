import type { MetadataRoute } from "next";
import { editionHref } from "@/lib/communities";
import { listContent } from "@/lib/content";
import { listPublicCampaigns, residentGuide } from "@/lib/db";
import { editionIsCurrent } from "@/lib/format";
import { ensureIndexNowKeyFile } from "@/lib/indexnow";
import { isLocalGuideComingSoon } from "@/lib/local-guide";
import { editionPortfolioProjects, studioPortfolioProjects } from "@/lib/portfolio-projects";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  ensureIndexNowKeyFile();
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const now = new Date();
  const guideComingSoon = isLocalGuideComingSoon();

  const staticPaths: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
    { path: "", priority: 1, changeFrequency: "weekly" },
    { path: "/direct-mail", priority: 0.9, changeFrequency: "monthly" },
    { path: "/consulting", priority: 0.9, changeFrequency: "monthly" },
    { path: "/design", priority: 0.9, changeFrequency: "monthly" },
    { path: "/printing", priority: 0.9, changeFrequency: "monthly" },
    { path: "/delivery", priority: 0.9, changeFrequency: "monthly" },
    { path: "/community-projects", priority: 0.9, changeFrequency: "weekly" },
    { path: "/local", priority: guideComingSoon ? 0.4 : 0.8, changeFrequency: guideComingSoon ? "weekly" : "daily" },
    { path: "/edmonton", priority: 0.85, changeFrequency: "weekly" },
    { path: "/calgary", priority: 0.85, changeFrequency: "weekly" },
    { path: "/about", priority: 0.6, changeFrequency: "monthly" },
    { path: "/our-work", priority: 0.6, changeFrequency: "monthly" },
    { path: "/quote", priority: 0.8, changeFrequency: "monthly" },
    { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
    { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
  ];

  // Keep campaign data intact, but do not index deep local guide URLs while Coming Soon.
  const communities = guideComingSoon
    ? []
    : (await residentGuide(false)).communities.map((community) => ({
        url: `${base}/local/${community.slug}`,
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }));

  const editions = guideComingSoon
    ? []
    : (await listPublicCampaigns()).flatMap((edition) => {
        const current = editionIsCurrent(edition.campaign.status, edition.campaign.endsOn);
        const businesses = edition.ads.filter((ad) => !ad.placeholder && !ad.placeholderArt);
        // Preserve offline QR destinations, but do not advertise empty editions to crawlers.
        if (businesses.length === 0) return [];
        const path = editionHref(edition.campaign.slug, edition.campaign.neighbourhood);
        const entries: MetadataRoute.Sitemap = [
          {
            url: `${base}${path}`,
            lastModified: now,
            changeFrequency: current ? "daily" : "monthly",
            priority: current ? 0.8 : 0.5,
          },
        ];
        for (const ad of businesses) {
          entries.push({
            url: `${base}/local/business/${ad.id}`,
            lastModified: now,
            changeFrequency: current ? "weekly" : "monthly",
            priority: 0.6,
          });
          if (ad.offerHeadline && !ad.offerExpired && current) {
            entries.push({
              url: `${base}/local/offer/${ad.id}`,
              lastModified: now,
              changeFrequency: "weekly",
              priority: 0.55,
            });
          }
        }
        return entries;
      });

  const studio = studioPortfolioProjects((await listContent("project", true)));
  const portfolio = [...studio, ...editionPortfolioProjects((await listPublicCampaigns()), new Set())].map((project) => ({
    url: `${base}/community-projects/${project.id}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.55,
  }));

  return [
    ...staticPaths.map((item) => ({
      url: `${base}${item.path || "/"}`,
      lastModified: now,
      changeFrequency: item.changeFrequency,
      priority: item.priority,
    })),
    ...communities,
    ...editions,
    ...portfolio,
  ];
}
