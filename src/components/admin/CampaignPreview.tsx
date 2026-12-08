"use client";

import { useMemo, useState } from "react";
import { CommunityGuide, type GuideAd } from "@/components/local/CommunityGuide";
import { fairRotateWeighted } from "@/lib/rotation";
import type { EditorCampaign, EditorPlacement, PublicCampaign } from "@/lib/types";

const SIZES = [4, 8, 12, 14, 15, 16] as const;
const DEVICES = [
  { id: "desktop", label: "Desktop", width: "100%" },
  { id: "tablet", label: "Tablet", width: "820px" },
  { id: "mobile", label: "Mobile", width: "390px" },
] as const;

type Props = {
  campaign: EditorCampaign;
  placements: EditorPlacement[];
};

function toGuideAds(placements: EditorPlacement[], campaignId: string): GuideAd[] {
  return placements
    .filter((placement) => placement.active)
    .sort((a, b) => a.position - b.position)
    .map((placement) => ({
      id: placement.id,
      name: placement.name || `Position ${placement.position}`,
      imagePath: placement.imagePath || "",
      imageMime: placement.imageMime || "application/octet-stream",
      imageWidth: placement.imageWidth,
      imageHeight: placement.imageHeight,
      position: placement.position,
      category: placement.category || "Local business",
      offerHeadline: placement.offerHeadline || null,
      offerDetails: placement.offerDetails || null,
      offerInstructions: placement.offerInstructions || null,
      offerCode: placement.offerCode || null,
      offerTerms: placement.offerTerms || null,
      offerCta: (placement.offerCta || "") as GuideAd["offerCta"],
      offerBookingUrl: placement.offerBookingUrl || null,
      offerRedemption: placement.offerRedemption || "",
      exclusiveKind: placement.exclusiveKind === "edition" || placement.exclusiveKind === "resident" ? placement.exclusiveKind : null,
      offerExpiresOn: placement.offerExpiresOn || null,
      offerStartsOn: placement.offerStartsOn || null,
      offerExpired: false,
      description: placement.description || null,
      phone: placement.phone || null,
      contactEmail: placement.contactEmail || null,
      destinationUrl: placement.destinationUrl || "https://example.com",
      logoPath: placement.logoPath,
      logoMime: placement.logoMime,
      instagram: placement.instagram,
      facebook: placement.facebook,
      placeholder: false,
      placeholderArt: false,
      services: placement.services || "",
      heroStyle: placement.heroStyle || "default",
      heroImagePath: placement.heroImagePath,
      heroImageMime: placement.heroImageMime,
      heroFocalX: placement.heroFocalX ?? 50,
      heroFocalY: placement.heroFocalY ?? 50,
      heroOverlay: placement.heroOverlay ?? 0.55,
      brandPrimary: placement.brandPrimary || "#173d2b",
      brandSecondary: placement.brandSecondary || "#255b39",
      brandText: placement.brandText || "#f7f1df",
      profilePrimaryCta: (placement.profilePrimaryCta || "") as GuideAd["profilePrimaryCta"],
      profileSecondaryCta: (placement.profileSecondaryCta || "") as GuideAd["profileSecondaryCta"],
      profilePrimaryLabel: placement.profilePrimaryLabel || "",
      profileSecondaryLabel: placement.profileSecondaryLabel || "",
      tagline: placement.tagline || "",
      adUnits: placement.adUnits === 2 ? 2 : 1,
      campaignId,
      href: `/local/business/${placement.id}?preview=1`,
    }));
}

export function CampaignPreview({ campaign, placements }: Props) {
  const allAds = useMemo(() => toGuideAds(placements, campaign.id), [placements, campaign.id]);
  const [size, setSize] = useState<(typeof SIZES)[number]>(Math.min(16, Math.max(4, allAds.length)) as (typeof SIZES)[number]);
  const [device, setDevice] = useState<(typeof DEVICES)[number]["id"]>("desktop");
  const [sessionIndex, setSessionIndex] = useState(0);
  const [showOffersOnly, setShowOffersOnly] = useState(false);

  const roster = useMemo(() => {
    const base = allAds.slice(0, size);
    return showOffersOnly ? base.filter((ad) => ad.offerHeadline) : base;
  }, [allAds, size, showOffersOnly]);

  const ordered = useMemo(() => {
    const ids = roster.map((ad) => ad.id);
    const units = Object.fromEntries(roster.map((ad) => [ad.id, ad.adUnits === 2 ? 2 : 1]));
    const rotated = fairRotateWeighted(ids, units, sessionIndex);
    const byId = new Map(roster.map((ad) => [ad.id, ad]));
    return rotated.map((id) => byId.get(id)!).filter(Boolean);
  }, [roster, sessionIndex]);

  const publicCampaign: PublicCampaign = {
    id: campaign.id,
    slug: campaign.slug,
    name: campaign.name,
    neighbourhood: campaign.neighbourhood,
    eyebrow: campaign.eyebrow,
    headline: campaign.headline,
    summary: campaign.summary,
    communities: campaign.communities,
    status: campaign.status,
    startsOn: campaign.startsOn || null,
    endsOn: campaign.endsOn || null,
    city: campaign.city,
    coverPath: campaign.coverPath,
    coverMime: campaign.coverMime,
    coverWidth: campaign.coverWidth,
    coverHeight: campaign.coverHeight,
    frontArtPath: campaign.frontArtPath,
    frontArtMime: campaign.frontArtMime,
    frontArtWidth: campaign.frontArtWidth,
    frontArtHeight: campaign.frontArtHeight,
    backArtPath: campaign.backArtPath,
    backArtMime: campaign.backArtMime,
    backArtWidth: campaign.backArtWidth,
    backArtHeight: campaign.backArtHeight,
    headlineB: campaign.headlineB || null,
    hotspotsJson: campaign.hotspotsJson || null,
    distributionQty: campaign.distributionQty || "",
    industries: campaign.industries || "",
  };

  const frame = DEVICES.find((item) => item.id === device) || DEVICES[0];

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-navy/10 bg-white p-4 shadow-card">
        <p className="text-sm text-muted">
          Preview uses the same community page components as production. Rotation here is local only and does not advance the public counter.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {SIZES.map((value) => (
            <button
              key={value}
              type="button"
              className={size === value ? "btn" : "btn-quiet"}
              onClick={() => {
                setSize(value);
                setSessionIndex(0);
              }}
            >
              {value} businesses
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {DEVICES.map((item) => (
            <button key={item.id} type="button" className={device === item.id ? "btn" : "btn-quiet"} onClick={() => setDevice(item.id)}>
              {item.label}
            </button>
          ))}
          <button type="button" className="btn-line" onClick={() => setSessionIndex((value) => value + 1)}>
            Simulate Next Visitor
          </button>
          <button type="button" className={showOffersOnly ? "btn" : "btn-quiet"} onClick={() => setShowOffersOnly((value) => !value)}>
            {showOffersOnly ? "Showing offers only" : "Preview Active Offers"}
          </button>
          {ordered[0] ? (
            <a className="btn-quiet" href={`/local/business/${ordered[0].id}?preview=1`} target="_blank" rel="noreferrer">
              Preview Business Profile
            </a>
          ) : null}
        </div>
        <p className="mt-3 text-sm text-ink/60">
          Local preview session {sessionIndex + 1} · showing {ordered.length} of {allAds.length} businesses
          {allAds.length < size ? ` (campaign only has ${allAds.length})` : ""}
        </p>
      </div>

      <div className="overflow-x-auto rounded-[1.5rem] border border-navy/10 bg-[#f4f1ea] p-3 md:p-5">
        <div className="mx-auto transition-[width] duration-300" style={{ width: frame.width, maxWidth: "100%" }}>
          <CommunityGuide
            campaign={publicCampaign}
            ads={ordered}
            neighbourhoods={(campaign.communities || "").split(/[,&]/).map((part) => part.trim()).filter(Boolean)}
            past={false}
            previewMode
            returnHref={`/admin/campaigns/${campaign.id}`}
          />
        </div>
      </div>
    </div>
  );
}
