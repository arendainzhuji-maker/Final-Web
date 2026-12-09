import type { Metadata } from "next";
import { LocalNewsletter } from "@/components/Directory";
import { JsonLd } from "@/components/JsonLd";
import { EditionCoverGrid } from "@/components/local/EditionCoverGrid";
import { bindEditionCovers, comingSoonEditionCovers } from "@/lib/edition-covers";
import { listCommunities, listPublicCampaigns } from "@/lib/db";
import { canPreviewLocalGuide, isLocalGuideComingSoon } from "@/lib/local-guide";
import { breadcrumbJsonLd, itemListJsonLd, pageMeta } from "@/lib/seo";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMeta({
  title: "Community Editions | Last Stop Mail",
  description:
    "Discover local favourites, explore special offers and support the businesses in your neighbourhood across Edmonton, St. Albert, and Calgary.",
  path: "/local",
});

export default async function LocalIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ subscribed?: string; subError?: string; preview?: string }>;
}) {
  const params = await searchParams;
  const session = params.preview === "1" ? await getSession() : null;
  const previewOpen = canPreviewLocalGuide(params.preview, session);

  // Public visitors see curated stacked Coming Soon rows. Admin/dev ?preview=1 keeps live covers.
  const covers =
    isLocalGuideComingSoon() && !previewOpen
      ? comingSoonEditionCovers()
      : bindEditionCovers(
          await listPublicCampaigns(),
          Object.fromEntries((await listCommunities(true)).map((item) => [item.slug, item.neighbourhoods])),
        );

  return (
    <main className="local-page">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Local businesses", path: "/local" },
          ]),
          itemListJsonLd({
            name: "Community editions",
            path: "/local",
            items: covers.map((cover) => ({ name: `${cover.title} — ${cover.featuredNeighbourhoods.join(", ")}`, path: "/local" })),
          }),
        ]}
      />
      <section className="local-intro hero-wash shell px-4 pb-5 pt-2 text-center md:pb-6">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#255b39]">Good Things Grow Locally.</p>
        <h1 className="mx-auto mt-3 max-w-4xl font-serif text-[clamp(2.1rem,1rem+4.5vw,4rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[#202820]">
          Local Businesses Proudly Serving
          <span className="block text-[#255b39]">Your Community.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl font-serif text-base leading-relaxed text-[#202820]/70 md:text-lg">
          Discover local favourites, explore special offers and support the businesses in your neighbourhood.
        </p>
      </section>

      <section className="local-editions shell px-4 pb-6 pt-1">
        <EditionCoverGrid covers={covers} />
      </section>

      <p className="shell px-4 pb-3 pt-2 text-center font-serif text-2xl text-[#255b39]">Good Things Grow Locally.</p>
      <p className="shell px-4 pb-8 text-center text-sm text-[#202820]/60">Proudly serving Edmonton & Calgary. Alberta focused.</p>

      <div className="shell px-4 pb-16">
        <LocalNewsletter sourcePath="/local" initialSuccess={params.subscribed === "1"} initialError={params.subError || ""} />
      </div>
    </main>
  );
}
