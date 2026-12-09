import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoArt } from "@/components/Directory";
import { JsonLd } from "@/components/JsonLd";
import { BusinessProfileView } from "@/components/local/BusinessProfileView";
import { LocalComingSoon } from "@/components/local/LocalComingSoon";
import { TrackView } from "@/components/TrackView";
import { editionHref } from "@/lib/communities";
import { demonstrationAd } from "@/lib/demo-offers";
import { getPublicPlacement } from "@/lib/db";
import { editionIsCurrent } from "@/lib/format";
import { canPreviewLocalGuide, isLocalGuideComingSoon } from "@/lib/local-guide";
import { allowDemonstration } from "@/lib/preview";
import { breadcrumbJsonLd, pageMeta, participatingBusinessJsonLd } from "@/lib/seo";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  if (isLocalGuideComingSoon()) {
    return pageMeta({
      title: "Community Editions Coming Soon | Last Stop Mail",
      description: "Neighbourhood business guides from Last Stop Mail are coming soon.",
      path: `/local/business/${id}`,
      noindex: true,
    });
  }
  if (id.startsWith("demo-")) {
    return pageMeta({
      title: "Demonstration preview | Last Stop Mail",
      description: "A sample card used to preview the resident layout.",
      path: `/local/business/${id}`,
      noindex: true,
    });
  }
  const result = (await getPublicPlacement(id, false));
  if (!result || result.unavailable || !result.ad || result.ad.placeholder) {
    return pageMeta({
      title: "Local business | Last Stop Mail",
      description: "This business listing is not available.",
      path: `/local/business/${id}`,
      noindex: true,
    });
  }
  const offer = result.ad.offerHeadline && !result.ad.offerExpired ? result.ad.offerHeadline : "";
  const tagline = result.ad.tagline || "";
  const shortDescription = (result.ad.description || "").split(/\n+/)[0]?.trim() || "";
  const titleBit = tagline || offer || result.ad.category || "";
  return pageMeta({
    title: `${result.ad.name}${titleBit ? ` – ${titleBit}` : ""} | Last Stop Mail`,
    description:
      shortDescription ||
      tagline ||
      `${result.ad.name}${offer ? ` — ${offer}` : ""}, featured with Last Stop Mail in ${result.campaign.neighbourhood}.`,
    path: `/local/business/${id}`,
  });
}

export default async function BusinessProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const previewRequested = query.preview === "1";
  const session = previewRequested ? await getSession() : null;
  if (isLocalGuideComingSoon() && !canPreviewLocalGuide(query.preview, session)) {
    return <LocalComingSoon sourcePath={`/local/business/${id}`} />;
  }
  if (id.startsWith("demo-")) {
    const sample = allowDemonstration(query.preview, session) ? demonstrationAd(id) : null;
    if (!sample) notFound();
    return (
      <main className="shell mx-auto max-w-[760px] px-4 pb-16 pt-4 text-center">
        <p className="rounded-full bg-[#173d2b] px-4 py-2 text-sm text-white">Demonstration preview. This is not a published business.</p>
        <div className="mt-6 overflow-hidden rounded-[0.35rem] bg-[#e7eee4]">
          <DemoArt kind={sample.illustration} />
        </div>
        <p className="mt-6 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#255b39]">{sample.category}</p>
        <h1 className="mt-2 font-serif text-4xl text-[#202820]">{sample.name}</h1>
        <p className="mt-3 text-base leading-relaxed text-[#202820]/75">{sample.description}</p>
      </main>
    );
  }
  const result = (await getPublicPlacement(id, Boolean(session)));
  if (!result || result.unavailable || !result.ad) notFound();
  if (result.ad.placeholder && !(previewRequested && session)) notFound();
  const ad = result.ad;
  const past = !editionIsCurrent(result.campaign.status, result.campaign.endsOn);
  const campaignHref = editionHref(result.campaign.slug, result.campaign.neighbourhood);
  const viewAd = past && ad.offerHeadline ? { ...ad, offerExpired: true } : ad;

  const profilePath = `/local/business/${ad.id}`;
  const image = ad.imagePath ? (ad.imagePath.startsWith("/") ? ad.imagePath : `/api/media/${encodeURIComponent(ad.imagePath)}`) : null;
  const activeOffer =
    ad.offerHeadline && !ad.offerExpired && !past
      ? {
          headline: ad.offerHeadline,
          description: ad.offerDetails,
          url: `/local/offer/${ad.id}`,
          validThrough: ad.offerExpiresOn,
        }
      : null;

  return (
    <>
      {!previewRequested && !ad.placeholder ? (
        <JsonLd
          data={[
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Local businesses", path: "/local" },
              { name: result.campaign.name, path: campaignHref },
              { name: ad.name, path: profilePath },
            ]),
            participatingBusinessJsonLd({
              name: ad.name,
              description: ad.description,
              path: profilePath,
              category: ad.category,
              phone: ad.phone,
              website: ad.destinationUrl?.startsWith("http") ? ad.destinationUrl : null,
              image,
              neighbourhood: result.campaign.neighbourhood,
              offer: activeOffer,
            }),
          ]}
        />
      ) : null}
      {!previewRequested ? <TrackView type="profile_view" campaignId={result.campaign.id} placementId={ad.id} label={ad.name} audience="resident" /> : null}
      <BusinessProfileView ad={viewAd} campaign={result.campaign} campaignHref={campaignHref} preview={previewRequested} />
    </>
  );
}
