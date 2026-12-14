import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LocalNewsletter } from "@/components/Directory";
import { JsonLd } from "@/components/JsonLd";
import { EditionCoverGrid } from "@/components/local/EditionCoverGrid";
import { LocalComingSoon } from "@/components/local/LocalComingSoon";
import { bindEditionCovers, editionCoverDefs } from "@/lib/edition-covers";
import { editionHref } from "@/lib/communities";
import { getCommunityBySlug, listCommunities, listDirectory } from "@/lib/db";
import { canPreviewLocalGuide, isLocalGuideComingSoon } from "@/lib/local-guide";
import { breadcrumbJsonLd, itemListJsonLd, pageMeta } from "@/lib/seo";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ community: string }>;
}): Promise<Metadata> {
  const { community } = await params;
  if (isLocalGuideComingSoon()) {
    return pageMeta({
      title: "Community Editions Coming Soon | Last Stop Mail",
      description: "Neighbourhood business guides from Last Stop Mail are coming soon.",
      path: `/local/${community}`,
      noindex: true,
    });
  }
  const record = (await getCommunityBySlug(community));
  const name = record?.name || community;
  const editions = (await listDirectory(community));
  const hasBusinesses = editions.some((edition) => edition.ads.some((ad) => !ad.placeholder));
  return pageMeta({
    title: `${name} Community Editions | Last Stop Mail`,
    description: `Discover local favourites and special offers in ${name}.`,
    path: `/local/${community}`,
    noindex: !hasBusinesses,
  });
}

export default async function CommunityDirectoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ community: string }>;
  searchParams: Promise<{ subscribed?: string; subError?: string; preview?: string }>;
}) {
  const { community } = await params;
  const query = await searchParams;
  const session = query.preview === "1" ? await getSession() : null;
  if (isLocalGuideComingSoon() && !canPreviewLocalGuide(query.preview, session)) {
    return (
      <LocalComingSoon
        sourcePath={`/local/${community}`}
        subscribed={query.subscribed === "1"}
        subError={query.subError || ""}
      />
    );
  }
  const record = (await getCommunityBySlug(community));
  const editions = (await listDirectory(community));
  if ((!record || !record.active) && editions.length === 0) notFound();
  const name = record?.name || editions[0]?.campaign.neighbourhood || community;
  const communityNeighbourhoods = Object.fromEntries((await listCommunities(true)).map((item) => [item.slug, item.neighbourhoods]));
  const covers = bindEditionCovers(editions, communityNeighbourhoods).filter((cover) => cover.communitySlug === community);
  const fallback =
    covers.length > 0
      ? covers
      : editions.map((edition, index) => ({
          id: edition.campaign.id,
          communitySlug: community,
          title: edition.campaign.neighbourhood || name,
          editionLabel: edition.campaign.eyebrow || `Edition ${String(index + 1).padStart(2, "0")}`,
          neighbourhoods: [],
          theme: (editionCoverDefs.find((item) => item.communitySlug === community)?.theme || "st-albert") as "st-albert",
          city: record?.city || "",
          href: edition.ads.some((ad) => !ad.placeholder) ? editionHref(edition.campaign.slug, edition.campaign.neighbourhood) : null,
          status: !edition.ads.some((ad) => !ad.placeholder) ? ("coming-soon" as const) : edition.campaign.status === "archived" ? ("archived" as const) : ("open" as const),
          campaign: edition.campaign,
          coverImage: edition.campaign.coverPath ? `/api/media/${encodeURIComponent(edition.campaign.coverPath)}` : null,
          featuredNeighbourhoods: (edition.campaign.communities || "")
            .split(/[,&]/)
            .map((part) => part.trim())
            .filter(Boolean),
        }));

  return (
    <main>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Local businesses", path: "/local" },
            { name, path: `/local/${community}` },
          ]),
          itemListJsonLd({
            name: `${name} community editions`,
            path: `/local/${community}`,
            items: fallback
              .filter((cover): cover is typeof cover & { href: string } => Boolean(cover.href))
              .map((cover) => ({ name: cover.editionLabel || cover.title, path: cover.href })),
          }),
        ]}
      />
      <section className="hero-wash shell px-4 pb-8 pt-10 text-center md:pb-10 md:pt-14">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#255b39]">Good Things Grow Locally.</p>
        <h1 className="mx-auto mt-3 max-w-4xl font-serif text-[clamp(2.1rem,1rem+4.5vw,4.25rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[#202820]">
          Local Businesses Proudly Serving
          <span className="block text-[#255b39]">{name}.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#202820]/75 md:text-lg">
          Discover local favourites, explore special offers and support the businesses in your neighbourhood.
        </p>
        <Link href="/local" className="mt-6 inline-flex text-sm font-semibold text-[#255b39]">
          ← All community editions
        </Link>
      </section>

      <section className="shell px-4 pb-6">
        {fallback.length > 0 ? (
          <EditionCoverGrid covers={fallback} />
        ) : (
          <div className="rounded-[1.5rem] bg-[#e7eee4] px-6 py-10 text-center">
            <h2 className="font-serif text-3xl text-[#173d2b]">Coming soon</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#202820]/80">
              A {name} community edition has not been published yet. Neighbourhoods and participating businesses will appear here once the campaign goes live.
            </p>
          </div>
        )}
      </section>

      <div className="shell px-4 pb-16">
        <LocalNewsletter
          campaignId={editions[0]?.campaign.id}
          sourcePath={`/local/${community}`}
          initialSuccess={query.subscribed === "1"}
          initialError={query.subError || ""}
        />
      </div>
    </main>
  );
}
