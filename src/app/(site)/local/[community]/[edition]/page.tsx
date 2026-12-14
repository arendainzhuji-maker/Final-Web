import type { Metadata } from "next";
import Link from "next/link";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import { LocalNewsletter } from "@/components/Directory";
import { JsonLd } from "@/components/JsonLd";
import { CommunityGuide } from "@/components/local/CommunityGuide";
import { LocalComingSoon } from "@/components/local/LocalComingSoon";
import { TrackView } from "@/components/TrackView";
import { demonstrationAds } from "@/lib/demo-offers";
import { getPublicBySlug, nextRotatedOrder, resolveCampaignSlug } from "@/lib/db";
import { headlineVariant } from "@/lib/experiment";
import { editionIsCurrent, formatDate } from "@/lib/format";
import { canPreviewLocalGuide, isLocalGuideComingSoon } from "@/lib/local-guide";
import { breadcrumbJsonLd, itemListJsonLd, pageMeta } from "@/lib/seo";
import { allowDemonstration } from "@/lib/preview";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

type RotCookie = { hash: string; order: string[]; index: number };

function readRotation(raw: string | undefined, rosterIds: string[]): string[] | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as RotCookie;
    if (!parsed?.hash || !Array.isArray(parsed.order)) return null;
    if (parsed.order.length !== rosterIds.length) return null;
    const known = new Set(parsed.order);
    if (rosterIds.some((id) => !known.has(id))) return null;
    return parsed.order;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ community: string; edition: string }>;
}): Promise<Metadata> {
  const { community, edition } = await params;
  if (isLocalGuideComingSoon()) {
    return pageMeta({
      title: "Community Editions Coming Soon | Last Stop Mail",
      description: "Neighbourhood business guides from Last Stop Mail are coming soon.",
      path: `/local/${community}/${edition}`,
      noindex: true,
    });
  }
  const slug = (await resolveCampaignSlug(community, edition));
  const result = slug ? (await getPublicBySlug(slug, false)) : null;
  if (!result || result.unavailable) {
    return pageMeta({
      title: "Community campaign | Last Stop Mail",
      description: "This Last Stop Mail campaign is not available.",
      path: `/local/${community}/${edition}`,
      noindex: true,
    });
  }
  const useful = result.ads.some((ad) => !ad.placeholder);
  return pageMeta({
    title: `${result.campaign.name} | Last Stop Mail`,
    description: result.campaign.summary,
    path: `/local/${community}/${edition}`,
    noindex: result.campaign.status === "draft" || !useful,
  });
}

export default async function LocalEditionPage({
  params,
  searchParams,
}: {
  params: Promise<{ community: string; edition: string }>;
  searchParams: Promise<{ preview?: string; src?: string; subscribed?: string; subError?: string }>;
}) {
  const { community, edition } = await params;
  const query = await searchParams;
  const slug = (await resolveCampaignSlug(community, edition));
  if (!slug) notFound();
  const previewRequested = query.preview === "1";
  const session = previewRequested ? await getSession() : null;
  if (isLocalGuideComingSoon() && !canPreviewLocalGuide(query.preview, session)) {
    return (
      <LocalComingSoon
        sourcePath={`/local/${community}/${edition}`}
        subscribed={query.subscribed === "1"}
        subError={query.subError || ""}
      />
    );
  }
  const result = (await getPublicBySlug(slug, Boolean(session)));
  if (!result) notFound();
  if (result.unavailable) {
    return (
      <main className="shell px-4 py-16 text-center">
        <h1 className="font-serif text-4xl text-[#202820]">This edition is not available yet.</h1>
        <Link href="/local" className="btn mt-6">
          Explore community editions
        </Link>
      </main>
    );
  }

  const past = !editionIsCurrent(result.campaign.status, result.campaign.endsOn);
  const realAds = result.ads.filter((ad) => !ad.placeholder || Boolean(previewRequested && session));
  const liveAds = realAds.filter((ad) => !ad.placeholder);
  // Keep a helpful destination for previously printed QR codes while
  // hiding empty public editions from active browsing.
  if (!previewRequested && liveAds.length === 0) {
    return (
      <LocalComingSoon
        sourcePath={`/local/${community}/${edition}`}
        subscribed={query.subscribed === "1"}
        subError={query.subError || ""}
      />
    );
  }
  const demonstrate = allowDemonstration(query.preview, session) && liveAds.length === 0;
  const sourceAds = liveAds.length
    ? liveAds
    : demonstrate
      ? demonstrationAds({ slug: community, name: result.campaign.neighbourhood, city: result.campaign.city }).map((ad) => ({
          ...ad,
          imagePath: ad.promoImage || ad.imagePath,
          placeholder: false,
        }))
      : [];

  const rosterIds = sourceAds.map((ad) => ad.id);
  const unitsById = Object.fromEntries(sourceAds.map((ad) => [ad.id, ad.adUnits === 2 ? 2 : 1]));
  const jar = await cookies();
  const existingOrder =
    demonstrate || previewRequested ? null : readRotation(jar.get(`lsm_rot_${result.campaign.id}`)?.value, rosterIds);

  // Prefer the session cookie when present. If it is missing (first visit, blocked cookies,
  // or local HTTP), still render businesses immediately with a server-assigned order instead
  // of soft-redirect looping through /api/local/session.
  const savedOrder =
    demonstrate || previewRequested
      ? rosterIds
      : existingOrder ||
        (rosterIds.length > 0
          ? (await nextRotatedOrder(result.campaign.id, rosterIds, true, unitsById)).order
          : rosterIds);
  const byId = new Map(sourceAds.map((ad) => [ad.id, ad]));
  const ordered = savedOrder.map((id) => byId.get(id)).filter(Boolean) as typeof sourceAds;

  const postcardAds = ordered.map((ad) => ({
    ...ad,
    campaignId: result.campaign.id,
    // Postcard tiles always open the unique business profile (offers live on that page).
    href: `/local/business/${ad.id}${previewRequested ? "?preview=1" : ""}`,
    offerHref:
      ad.offerHeadline && !ad.offerExpired && !past
        ? `/local/offer/${ad.id}${previewRequested ? "?preview=1" : ""}`
        : undefined,
  }));

  const visitor = (await headers()).get("x-lsm-visitor") || "";
  const variant = headlineVariant(visitor, result.campaign.id, result.campaign.headlineB);
  const campaign = {
    ...result.campaign,
    headline: variant === "b" && result.campaign.headlineB ? result.campaign.headlineB : result.campaign.headline,
  };

  const neighbourhoods = (result.campaign.communities || "")
    .replace(/^featuring\s+/i, "")
    .replace(/local businesses in/i, "")
    .split(/[,&]| and /i)
    .map((part) => part.replace(/[.:]+$/g, "").trim())
    .filter(Boolean);

  const editionPath = `/local/${community}/${edition}`;
  const listAds = liveAds.filter((ad) => !ad.placeholderArt);

  return (
    <main className="mx-auto w-full max-w-[80rem] px-4 pb-16 pt-8">
      {!demonstrate && !previewRequested && listAds.length > 0 ? (
        <JsonLd
          data={[
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Local businesses", path: "/local" },
              { name: result.campaign.neighbourhood, path: `/local/${community}` },
              { name: result.campaign.name, path: editionPath },
            ]),
            itemListJsonLd({
              name: result.campaign.name,
              path: editionPath,
              items: listAds.map((ad) => ({ name: ad.name, path: `/local/business/${ad.id}` })),
            }),
          ]}
        />
      ) : null}
      {previewRequested && session ? (
        <p className="mb-4 rounded-full bg-[#173d2b] px-4 py-2 text-center text-sm text-white">Preview. Unpublished changes are visible only to you.</p>
      ) : null}
      {demonstrate ? (
        <p className="mb-4 rounded-full bg-[#173d2b] px-4 py-2 text-center text-sm text-white">Demonstration preview. These sample cards are not published businesses.</p>
      ) : null}
      {!previewRequested ? (
        <TrackView campaignId={result.campaign.id} community={community} label={result.campaign.slug} audience="resident" variant={result.campaign.headlineB ? variant : undefined} />
      ) : null}
      {past ? (
        <p className="mb-4 text-center text-sm text-[#202820]/80">
          This edition{result.campaign.endsOn ? ` ended ${formatDate(result.campaign.endsOn)}` : " has ended"}. The businesses stay here. Their offers are no longer active.
        </p>
      ) : null}

      <CommunityGuide
        campaign={campaign}
        ads={postcardAds}
        neighbourhoods={neighbourhoods}
        past={past}
        community={community}
        returnHref="/local"
      />

      <LocalNewsletter
        campaignId={result.campaign.id}
        sourcePath={`/local/${community}/${edition}`}
        initialSuccess={query.subscribed === "1"}
        initialError={query.subError || ""}
      />
    </main>
  );
}
