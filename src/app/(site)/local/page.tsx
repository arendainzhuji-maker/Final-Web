import type { Metadata } from "next";
import { LocalNewsletter } from "@/components/Directory";
import { JsonLd } from "@/components/JsonLd";
import { EditionCoverGrid } from "@/components/local/EditionCoverGrid";
import { LocalComingSoon } from "@/components/local/LocalComingSoon";
import { bindEditionCovers } from "@/lib/edition-covers";
import { listCommunities, listPublicCampaigns } from "@/lib/db";
import { canPreviewLocalGuide, isLocalGuideComingSoon } from "@/lib/local-guide";
import { breadcrumbJsonLd, itemListJsonLd, pageMeta } from "@/lib/seo";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMeta({
  title: isLocalGuideComingSoon()
    ? "Community Editions Coming Soon | Last Stop Mail"
    : "Community Editions | Last Stop Mail",
  description: isLocalGuideComingSoon()
    ? "Neighbourhood business guides from Last Stop Mail are coming soon across Edmonton, St. Albert, and Calgary."
    : "Discover local favourites, explore special offers and support the businesses in your neighbourhood across Edmonton, St. Albert, and Calgary.",
  path: "/local",
});

export default async function LocalIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ subscribed?: string; subError?: string; preview?: string }>;
}) {
  const params = await searchParams;
  const session = params.preview === "1" ? await getSession() : null;
  if (isLocalGuideComingSoon() && !canPreviewLocalGuide(params.preview, session)) {
    return (
      <LocalComingSoon
        sourcePath="/local"
        subscribed={params.subscribed === "1"}
        subError={params.subError || ""}
      />
    );
  }

  const editions = (await listPublicCampaigns());
  const communityNeighbourhoods = Object.fromEntries((await listCommunities(true)).map((item) => [item.slug, item.neighbourhoods]));
  const covers = bindEditionCovers(editions, communityNeighbourhoods);

  return (
    <main>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Local businesses", path: "/local" },
          ]),
          itemListJsonLd({
            name: "Community editions",
            path: "/local",
            items: covers
              .filter((cover): cover is typeof cover & { href: string } => Boolean(cover.href))
              .map((cover) => ({ name: cover.title, path: cover.href })),
          }),
        ]}
      />
      <section className="hero-wash shell px-4 pb-8 pt-10 text-center md:pb-10 md:pt-14">
        <p className="hero-line text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#255b39]">Good Things Grow Locally.</p>
        <h1 className="mx-auto mt-3 max-w-4xl font-serif text-[clamp(2.1rem,1rem+4.5vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[#202820]">
          Local Businesses Proudly Serving
          <span className="block text-[#255b39]">Your Community.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl font-serif text-base leading-relaxed text-[#202820]/70 md:text-lg">
          Discover local favourites, explore special offers and support the businesses in your neighbourhood.
        </p>
      </section>

      <section className="shell px-4 pb-6">
        <EditionCoverGrid covers={covers} />
      </section>

      <p className="shell px-4 pb-4 text-center font-serif text-2xl text-[#255b39]">Good Things Grow Locally.</p>
      <p className="shell px-4 pb-10 text-center text-sm text-[#202820]/60">Proudly serving Edmonton & Calgary. Alberta focused.</p>

      <div className="shell px-4 pb-16">
        <LocalNewsletter sourcePath="/local" initialSuccess={params.subscribed === "1"} initialError={params.subError || ""} />
      </div>
    </main>
  );
}
