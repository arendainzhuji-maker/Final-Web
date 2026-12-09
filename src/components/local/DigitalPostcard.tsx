"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { defaultHotspots } from "@/lib/edition-covers";
import type { PublicAd, PublicCampaign } from "@/lib/types";

export type PostcardAd = PublicAd & {
  href: string;
  campaignId: string;
};

export type PostcardHotspot = {
  side: "front" | "back";
  position: number;
  x: number;
  y: number;
  w: number;
  h: number;
};

type Props = {
  campaign: PublicCampaign;
  ads: PostcardAd[];
  frontArt?: string | null;
  backArt?: string | null;
  hotspots?: PostcardHotspot[] | null;
  past?: boolean;
  community?: string;
  returnHref?: string;
};

function sideAds(ads: PostcardAd[], side: "front" | "back") {
  const start = side === "front" ? 1 : 7;
  return Array.from({ length: 6 }, (_, index) => ads.find((ad) => ad.position === start + index) || null);
}

function track(payload: Record<string, unknown>) {
  void fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
}

function mediaSrc(path: string) {
  if (!path) return "";
  if (path.startsWith("/") && !path.startsWith("/api/")) return path;
  // Private Blob + local uploads must go through /api/media.
  if (/^https?:\/\//i.test(path) || !path.startsWith("/")) {
    return `/api/media/${encodeURIComponent(path)}`;
  }
  return path;
}

function AdTile({
  ad,
  past,
  onOpen,
}: {
  ad: PostcardAd | null;
  past?: boolean;
  onOpen?: (ad: PostcardAd) => void;
}) {
  if (!ad) return <div className="pc-tile is-empty" aria-hidden="true" />;
  const image = mediaSrc(ad.imagePath);
  const content = (
    <>
      {image ? <img src={image} alt="" /> : <span className="pc-tile-fallback" aria-hidden="true" />}
      <span className="sr-only">
        {ad.name}
        {ad.offerHeadline && !ad.offerExpired && !past ? `, ${ad.offerHeadline}` : ""}
      </span>
    </>
  );
  if (ad.placeholder) {
    return (
      <div className="pc-tile is-placeholder" aria-label={`${ad.name} (preview only)`}>
        {content}
      </div>
    );
  }
  return (
    <Link
      href={ad.href}
      className="pc-tile"
      onClick={() => {
        onOpen?.(ad);
        track({
          type: "ad_click",
          campaignId: ad.campaignId,
          placementId: ad.id,
          source: "resident",
          label: `postcard-ad-${ad.position}`,
        });
      }}
    >
      {content}
    </Link>
  );
}

function ArtworkSide({
  art,
  side,
  ads,
  hotspots,
  onOpen,
}: {
  art: string;
  side: "front" | "back";
  ads: PostcardAd[];
  hotspots: PostcardHotspot[];
  onOpen?: (ad: PostcardAd) => void;
}) {
  const regions = hotspots.filter((spot) => spot.side === side);
  return (
    <div className="pc-art-side">
      <img src={art} alt="" className="pc-art-image" />
      {regions.map((spot) => {
        const ad = ads.find((item) => item.position === spot.position);
        if (!ad || ad.placeholder) return null;
        return (
          <Link
            key={`${side}-${spot.position}`}
            href={ad.href}
            className="pc-hotspot"
            style={{ left: `${spot.x}%`, top: `${spot.y}%`, width: `${spot.w}%`, height: `${spot.h}%` }}
            aria-label={ad.name}
            onClick={() => {
              onOpen?.(ad);
              track({
                type: "ad_click",
                campaignId: ad.campaignId,
                placementId: ad.id,
                source: "resident",
                label: `postcard-hotspot-${ad.position}`,
              });
            }}
          />
        );
      })}
    </div>
  );
}

function GridSide({
  ads,
  past,
  onOpen,
}: {
  ads: (PostcardAd | null)[];
  past?: boolean;
  onOpen?: (ad: PostcardAd) => void;
}) {
  return (
    <div className="pc-grid-side">
      <div className="pc-grid-head">Your Local Business Guide</div>
      <div className="pc-grid">
        {ads.map((ad, index) => (
          <AdTile key={ad?.id || `empty-${index}`} ad={ad} past={past} onOpen={onOpen} />
        ))}
      </div>
      <p className="pc-grid-foot">LAST STOP MAIL · COMMUNITY EDITION</p>
    </div>
  );
}

export function DigitalPostcard({
  campaign,
  ads,
  frontArt,
  backArt,
  hotspots,
  past,
  community,
  returnHref = "/local",
}: Props) {
  const [flipped, setFlipped] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const spots = useMemo(() => (hotspots && hotspots.length ? hotspots : defaultHotspots()), [hotspots]);
  const front = useMemo(() => sideAds(ads, "front"), [ads]);
  const back = useMemo(() => sideAds(ads, "back"), [ads]);
  const clickable = ads.filter((ad) => !ad.placeholder);

  useEffect(() => {
    setReduceMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const saved = sessionStorage.getItem(`lsm-pc-side-${campaign.id}`);
    if (saved === "back") setFlipped(true);
    const y = sessionStorage.getItem(`lsm-pc-scroll-${campaign.id}`);
    if (y) {
      window.requestAnimationFrame(() => window.scrollTo(0, Number(y) || 0));
      sessionStorage.removeItem(`lsm-pc-scroll-${campaign.id}`);
    }
  }, [campaign.id]);

  function flip() {
    setFlipped((value) => {
      const next = !value;
      sessionStorage.setItem(`lsm-pc-side-${campaign.id}`, next ? "back" : "front");
      track({
        type: "postcard_flip",
        campaignId: campaign.id,
        source: "resident",
        label: next ? "to-back" : "to-front",
        community,
      });
      return next;
    });
  }

  function rememberReturn() {
    sessionStorage.setItem(`lsm-pc-side-${campaign.id}`, flipped ? "back" : "front");
    sessionStorage.setItem(`lsm-pc-scroll-${campaign.id}`, String(window.scrollY));
  }

  return (
    <section className="pc-experience">
      <div className="pc-toolbar">
        <Link href={returnHref} className="pc-back-link">
          ← Community editions
        </Link>
        <button type="button" className="btn" onClick={flip}>
          {flipped ? "Show Front" : "Flip Postcard"} →
        </button>
      </div>

      <div className="pc-intro text-center">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#255b39]">{campaign.eyebrow || "Community edition"}</p>
        <h1 className="mt-2 font-serif text-3xl leading-tight text-[#202820] md:text-5xl">{campaign.name}</h1>
        {campaign.summary ? <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-[#202820]/70">{campaign.summary}</p> : null}
        <p className="mt-4 text-sm font-medium text-[#173d2b]">Tap any advertisement to discover more about the business.</p>
        {past ? <p className="mt-2 text-sm text-[#202820]/70">This edition has ended. Businesses remain available; offers may no longer be active.</p> : null}
      </div>

      <div className={`pc-stage ${flipped ? "is-flipped" : ""} ${reduceMotion ? "is-static" : ""}`}>
        <div className="pc-card">
          <div className="pc-face pc-face-front">
            {frontArt ? (
              <ArtworkSide art={frontArt} side="front" ads={ads} hotspots={spots} onOpen={rememberReturn} />
            ) : (
              <GridSide ads={front} past={past} onOpen={rememberReturn} />
            )}
          </div>
          <div className="pc-face pc-face-back">
            {backArt ? (
              <ArtworkSide art={backArt} side="back" ads={ads} hotspots={spots} onOpen={rememberReturn} />
            ) : (
              <GridSide ads={back} past={past} onOpen={rememberReturn} />
            )}
          </div>
        </div>
      </div>

      {reduceMotion ? (
        <div className="mt-4 flex justify-center gap-3">
          <button type="button" className={`btn-line ${!flipped ? "ring-2 ring-[#255b39]/30" : ""}`} onClick={() => setFlipped(false)}>
            Front
          </button>
          <button type="button" className={`btn-line ${flipped ? "ring-2 ring-[#255b39]/30" : ""}`} onClick={() => setFlipped(true)}>
            Back
          </button>
        </div>
      ) : null}

      <div className="pc-list mt-10 md:mt-12">
        <h2 className="font-serif text-2xl text-[#202820] md:text-3xl">Businesses in this edition</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#202820]/70">
          A readable list for mobile browsing and accessibility. Each listing opens the business profile.
        </p>
        {clickable.length === 0 ? (
          <p className="mt-6 rounded-[1.25rem] bg-[#e7eee4] px-5 py-6 text-sm leading-relaxed text-[#202820]/80">
            Participating businesses will appear here once this community edition is published with live listings.
          </p>
        ) : (
          <ul className="mt-6 divide-y divide-[#ddd2bc] border-y border-[#ddd2bc]">
            {clickable.map((ad) => (
              <li key={ad.id}>
                <Link href={ad.href} className="flex items-center gap-4 py-4 transition hover:bg-[#f7f4ee]" onClick={rememberReturn}>
                  {mediaSrc(ad.imagePath) ? (
                    <img src={mediaSrc(ad.imagePath)} alt="" className="h-16 w-24 flex-none object-contain bg-[#e7eee4]" />
                  ) : (
                    <span className="h-16 w-24 flex-none bg-[#e7eee4]" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[#255b39]">{ad.category || "Local business"}</p>
                    <p className="truncate font-serif text-xl text-[#202820]">{ad.name}</p>
                    {ad.offerHeadline && !ad.offerExpired && !past ? <p className="mt-0.5 truncate text-sm text-[#173d2b]">{ad.offerHeadline}</p> : null}
                  </div>
                  <span className="flex-none text-sm font-semibold text-[#255b39]">Open →</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
