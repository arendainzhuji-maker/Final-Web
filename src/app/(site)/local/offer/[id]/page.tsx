import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocalOfferView } from "@/components/local/LocalOfferView";
import { LocalComingSoon } from "@/components/local/LocalComingSoon";
import { OfferDetail } from "@/components/OfferDetail";
import { TrackView } from "@/components/TrackView";
import { communitySlugFor, editionHref } from "@/lib/communities";
import { demonstrationAd } from "@/lib/demo-offers";
import { getPublicPlacement } from "@/lib/db";
import { editionIsCurrent, formatDate } from "@/lib/format";
import { canPreviewLocalGuide, isLocalGuideComingSoon } from "@/lib/local-guide";
import { phoneHref, offerPresentation, redemptionNotes } from "@/lib/offer-action";
import { pageMeta } from "@/lib/seo";
import { allowDemonstration } from "@/lib/preview";
import { getSession } from "@/lib/session";
import type { PublicAd } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  if (isLocalGuideComingSoon()) {
    return pageMeta({
      title: "Community Editions Coming Soon | Last Stop Mail",
      description: "Neighbourhood business guides from Last Stop Mail are coming soon.",
      path: `/local/offer/${id}`,
      noindex: true,
    });
  }
  if (id.startsWith("demo-")) {
    return pageMeta({
      title: "Demonstration offer | Last Stop Mail",
      description: "A sample offer used to preview the resident layout.",
      path: `/local/offer/${id}`,
      noindex: true,
    });
  }
  const result = (await getPublicPlacement(id, false));
  if (!result || result.unavailable || !result.ad || result.ad.placeholder) {
    return pageMeta({
      title: "Local offer | Last Stop Mail",
      description: "This offer is not available.",
      path: `/local/offer/${id}`,
      noindex: true,
    });
  }
  const headline = result.ad.offerHeadline?.split("\n")[0] || result.ad.name;
  const expired = Boolean(result.ad.offerHeadline) && (result.ad.offerExpired || !editionIsCurrent(result.campaign.status, result.campaign.endsOn));
  return pageMeta({
    title: expired ? `Offer ended | ${result.ad.name} | Last Stop Mail` : `${headline} | ${result.ad.name} | Last Stop Mail`,
    description: expired
      ? `This offer from ${result.ad.name} has ended. See the business and other local offers.`
      : result.ad.offerDetails || result.ad.description || `${headline} from ${result.ad.name} in ${result.campaign.neighbourhood}.`,
    path: `/local/offer/${id}`,
    noindex: expired || !result.ad.offerHeadline,
  });
}

export default async function OfferPage({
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
    return <LocalComingSoon sourcePath={`/local/offer/${id}`} />;
  }

  if (id.startsWith("demo-")) {
    const sample = allowDemonstration(query.preview, session) ? demonstrationAd(id) : null;
    if (!sample) notFound();
    return (
      <DemoOfferView
        ad={sample}
        area={sample.area}
        community="st-albert"
        campaignId="demo"
        expired={sample.offerExpired}
        back="/local?preview=1"
        exploreHref="/local?preview=1"
        businessHref={`/local/business/${sample.id}?preview=1`}
        previewHost={sample.previewHost || ""}
        promoImage={sample.promoImage || ""}
      />
    );
  }

  const result = (await getPublicPlacement(id, Boolean(session)));
  if (!result || result.unavailable || !result.ad || result.ad.placeholder) notFound();
  const ad = result.ad;
  const community = communitySlugFor(result.campaign.slug, result.campaign.neighbourhood);
  const past = !editionIsCurrent(result.campaign.status, result.campaign.endsOn);
  const expired = Boolean(ad.offerHeadline) && (past || ad.offerExpired);
  const campaignHref = editionHref(result.campaign.slug, result.campaign.neighbourhood);

  return (
    <>
      {!previewRequested && ad.offerHeadline && !expired ? (
        <TrackView
          type="offer_view"
          campaignId={result.campaign.id}
          placementId={ad.id}
          label={ad.offerHeadline.split("\n")[0] || ad.name}
          community={community}
          audience="resident"
        />
      ) : null}
      <LocalOfferView
        ad={ad}
        area={result.campaign.communities || result.campaign.neighbourhood}
        community={community}
        campaignId={result.campaign.id}
        expired={expired}
        campaignHref={campaignHref}
        businessHref={`/local/business/${ad.id}${previewRequested ? "?preview=1" : ""}`}
        preview={previewRequested}
      />
    </>
  );
}

function DemoOfferView({
  ad,
  area,
  community,
  campaignId,
  expired,
  back,
  exploreHref,
  businessHref,
  previewHost = "",
  promoImage = "",
}: {
  ad: PublicAd & { demonstration?: boolean };
  area: string;
  community: string;
  campaignId: string;
  expired: boolean;
  back: string;
  exploreHref: string;
  businessHref: string;
  previewHost?: string;
  promoImage?: string;
}) {
  const spotlight = !ad.offerHeadline;
  const lines = (ad.offerHeadline || "").split("\n").map((line) => line.trim()).filter(Boolean);
  const support = !spotlight && lines.length === 1 && ad.offerDetails && ad.offerDetails.length <= 90 ? ad.offerDetails : null;
  const presentation = expired || spotlight ? { primary: null, secondary: null, host: previewHost } : offerPresentation(ad, ad.id, previewHost);
  const instruction = ad.offerInstructions || redemptionNotes(ad).filter((note) => note !== ad.offerDetails).join(" ");
  const width = promoImage ? 1600 : ad.imageWidth || 0;
  const height = promoImage ? 900 : ad.imageHeight || 0;
  const postcard = width > 0 && height / width > 0.62;
  const image = promoImage
    ? { src: promoImage, width, height, postcard: false, alt: `${ad.name} offer` }
    : ad.imagePath
      ? { src: `/api/media/${encodeURIComponent(ad.imagePath)}`, width: width || 1200, height: height || 800, postcard, alt: `${ad.name} advertisement` }
      : null;

  return (
    <OfferDetail
      id={ad.id}
      name={ad.name}
      categoryLabel={spotlight ? ad.category.toUpperCase() : ad.exclusiveKind ? "Exclusive local offer" : ad.category.toUpperCase()}
      headline={lines}
      support={support}
      details={support ? null : ad.offerDetails}
      instruction={spotlight || expired ? null : instruction || null}
      code={spotlight || expired ? null : ad.offerCode}
      terms={[ad.offerTerms, !expired && ad.offerExpiresOn ? `Ends ${formatDate(ad.offerExpiresOn)}.` : ""].filter(Boolean).join(" ") || null}
      description={ad.description}
      phone={ad.phone}
      phoneLink={phoneHref(ad.phone)}
      area={area}
      campaignId={campaignId}
      community={community}
      demonstration={Boolean(ad.demonstration)}
      spotlight={spotlight}
      expired={expired}
      ended={expired ? `${ad.offerExpiresOn ? `This offer ended ${formatDate(ad.offerExpiresOn)}.` : "This offer is no longer active."} It stays at this address so a saved or shared link still opens.` : null}
      image={image}
      logo={ad.logoPath ? `/api/media/${encodeURIComponent(ad.logoPath)}` : null}
      host={presentation.host}
      primary={presentation.primary}
      secondary={presentation.secondary}
      businessHref={businessHref}
      back={back}
      exploreHref={exploreHref}
    />
  );
}
