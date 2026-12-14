"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { OfferActions } from "@/components/Directory";
import { adSizes, adSrcSet, mediaUrl } from "@/lib/ad-media";
import { IMAGE_STANDARDS } from "@/lib/image-standards";
import { formatMonth } from "@/lib/format";
import { packByAdUnits, postcardPageMeta } from "@/lib/postcard-layout";
import type { PublicAd, PublicCampaign } from "@/lib/types";
import { getBusinessWebsiteMedia } from "@/lib/business-website-media";

const AD = IMAGE_STANDARDS.postcardAd;
const COVER = IMAGE_STANDARDS.businessCover;

export type GuideAd = PublicAd & {
  href: string;
  offerHref?: string;
  campaignId: string;
};

type Props = {
  campaign: PublicCampaign;
  ads: GuideAd[];
  neighbourhoods: string[];
  returnHref?: string;
  past?: boolean;
  community?: string;
  previewMode?: boolean;
};

function track(payload: Record<string, unknown>, previewMode?: boolean) {
  if (previewMode) return;
  void fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => {});
}

function PostcardAd({
  ad,
  past,
  onOpen,
  observe,
  previewMode,
}: {
  ad: GuideAd;
  past?: boolean;
  onOpen?: () => void;
  observe?: (node: HTMLElement | null, ad: GuideAd, surface: "postcard" | "collection") => void;
  previewMode?: boolean;
}) {
  const art = mediaUrl(ad.imagePath, 800);
  const [artFailed, setArtFailed] = useState(false);
  const hasArt = Boolean(art && !artFailed);
  const hasOffer = Boolean(ad.offerHeadline && !ad.offerExpired && !past);
  const support = hasOffer ? ad.offerHeadline! : ad.tagline || ad.category || "Local business";
  const srcSet = adSrcSet(ad.imagePath);
  const double = ad.adUnits === 2;

  return (
    <article
      className={`cg-ad cg-ad-postcard${hasArt ? "" : " is-fallback"}${double ? " is-double" : ""}`}
      ref={(node) => observe?.(node, ad, "postcard")}
    >
      <Link
        href={ad.href}
        className="cg-ad-link"
        aria-label={`Explore ${ad.name}`}
        onClick={() => {
          onOpen?.();
          track(
            {
              type: "ad_click",
              campaignId: ad.campaignId,
              placementId: ad.id,
              source: "resident",
              label: `guide-ad-${ad.position}`,
            },
            previewMode,
          );
        }}
      >
        <span className="cg-ad-art" aria-hidden={hasArt ? undefined : true}>
          {hasArt ? (
            <img
              src={art}
              srcSet={srcSet}
              sizes={adSizes("postcard")}
              alt=""
              width={ad.imageWidth || AD.width}
              height={ad.imageHeight || AD.height}
              loading="lazy"
              decoding="async"
              draggable={false}
              onError={() => setArtFailed(true)}
            />
          ) : (
            <span
              className="cg-ad-fallback is-branded"
              style={
                {
                  "--cg-brand-primary": ad.brandPrimary || "#173d2b",
                  "--cg-brand-secondary": ad.brandSecondary || "#255b39",
                  "--cg-brand-text": ad.brandText || "#f7f1df",
                } as CSSProperties
              }
            >
              <strong>{ad.name}</strong>
              <em>{support}</em>
            </span>
          )}
        </span>
        <span className="cg-ad-explore" aria-hidden="true">
          Explore Business
        </span>
        <span className="sr-only">
          {ad.name}
          {support ? `, ${support}` : ""}
        </span>
      </Link>
    </article>
  );
}

function CollectionCard({
  ad,
  past,
  onOpen,
  observe,
  previewMode,
}: {
  ad: GuideAd;
  past?: boolean;
  onOpen?: () => void;
  observe?: (node: HTMLElement | null, ad: GuideAd, surface: "postcard" | "collection") => void;
  previewMode?: boolean;
}) {
  const [coverFailed, setCoverFailed] = useState(false);
  const [adArtFailed, setAdArtFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const websitePhoto = getBusinessWebsiteMedia(ad.id)?.photos[0];
  const coverPhoto = websitePhoto?.src || mediaUrl(ad.heroImagePath, 800);
  const adArt = mediaUrl(ad.imagePath, 600);
  const logo = mediaUrl(ad.logoPath, 200);
  const hasOffer = Boolean(ad.offerHeadline && !ad.offerExpired && !past);
  const viewHref = hasOffer && ad.offerHref ? ad.offerHref : ad.href;
  const viewLabel = hasOffer ? "View Offer" : "View Business";
  const fitCover = Boolean(websitePhoto);
  const hasCroppableCover = Boolean(coverPhoto) && !coverFailed;

  return (
    <article className={`cg-biz${hasOffer ? " has-offer" : ""}`} ref={(node) => observe?.(node, ad, "collection")}>
      <Link
        href={ad.href}
        className={`cg-biz-cover${hasCroppableCover ? " is-photo" : " is-ad-fallback"}${fitCover && hasCroppableCover ? " is-fit-photo" : ""}`}
        style={fitCover ? { "--cg-photo": `url("${coverPhoto}")`, "--business-focal": websitePhoto?.position || "center" } as CSSProperties : undefined}
        onClick={onOpen}
        aria-label={`View business: ${ad.name}`}
      >
        {hasCroppableCover && coverPhoto ? (
          <img
            src={coverPhoto}
            alt=""
            width={COVER.width}
            height={COVER.height}
            style={{ objectPosition: websitePhoto?.position || `${ad.heroFocalX ?? 50}% ${ad.heroFocalY ?? 50}%` }}
            onError={() => setCoverFailed(true)}
          />
        ) : adArt && !adArtFailed ? (
          <img
            src={adArt}
            srcSet={adSrcSet(ad.imagePath)}
            sizes="(max-width: 640px) 92vw, (max-width: 1100px) 45vw, 22vw"
            alt=""
            width={ad.imageWidth || AD.width}
            height={ad.imageHeight || AD.height}
            className="cg-biz-ad-thumb"
            onError={() => setAdArtFailed(true)}
          />
        ) : (
          <span
            className="cg-biz-cover-branded"
            style={
              {
                "--cg-brand-primary": ad.brandPrimary || "#173d2b",
                "--cg-brand-secondary": ad.brandSecondary || "#255b39",
                "--cg-brand-text": ad.brandText || "#f7f1df",
              } as CSSProperties
            }
          >
            <strong>{ad.name}</strong>
            <em>{ad.tagline || ad.category || "Local business"}</em>
          </span>
        )}
        {hasCroppableCover && fitCover ? (
          <span className="cg-biz-cover-label" aria-hidden="true">Local spotlight</span>
        ) : null}
      </Link>
      <div className="cg-biz-body">
        <div className="cg-biz-identity">
          {logo && !logoFailed ? (
            <span className="cg-biz-logo">
              <img src={logo} alt="" width={500} height={500} onError={() => setLogoFailed(true)} />
            </span>
          ) : null}
          <div className="cg-biz-identity-copy">
            {ad.category ? <p className="cg-biz-cat">{ad.category}</p> : null}
            <h3 className="cg-biz-name">
              <Link href={ad.href} onClick={onOpen}>
                {ad.name}
              </Link>
            </h3>
          </div>
        </div>
        {ad.description ? <p className="cg-biz-desc">{ad.description}</p> : null}
        {hasOffer ? (
          <div className="cg-biz-offer" aria-label={`Community offer: ${ad.offerHeadline}`}>
            <div className="cg-biz-offer-header">
              <span className="cg-biz-offer-mark" aria-hidden="true">✦</span>
              <span>Community offer</span>
              <span className="cg-biz-offer-edition">Last Stop Mail</span>
            </div>
            <p className="cg-biz-offer-value">{ad.offerHeadline}</p>
          </div>
        ) : null}
        <div className="cg-biz-actions">
          <OfferActions
            id={ad.id}
            campaignId={ad.campaignId}
            name={ad.name}
            saveLabel={hasOffer ? "offer" : "business"}
            compact
            shareUrl={ad.href}
          />
          <Link href={viewHref} className="cg-biz-view" onClick={onOpen}>
            {viewLabel} <span className="cg-biz-arrow" aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export function CommunityGuide({
  campaign,
  ads,
  neighbourhoods,
  returnHref = "/local",
  past,
  community,
  previewMode,
}: Props) {
  const pages = useMemo(() => packByAdUnits(ads, 4), [ads]);
  const multiPage = pages.length > 1;
  const singleCompact = ads.length === 1;
  const lastPage = Math.max(0, pages.length - 1);
  const [page, setPage] = useState(0);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [dragOffset, setDragOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({
    active: false,
    dragging: false,
    startX: 0,
    startY: 0,
    delta: 0,
    width: 1,
    pointerId: -1,
  });
  const suppressClick = useRef(false);
  const SWIPE_ARM = 12;
  const SWIPE_PAGE = 56;
  const seenPostcard = useRef(new Set<string>());
  const seenCollection = useRef(new Set<string>());
  const firstPostcardLogged = useRef(false);
  function goTo(next: number) {
    setPage(Math.min(Math.max(next, 0), lastPage));
  }

  useEffect(() => {
    const saved = sessionStorage.getItem(`lsm-cg-page-${campaign.id}`);
    if (saved) setPage(Math.min(Number(saved) || 0, lastPage));
    const y = sessionStorage.getItem(`lsm-cg-scroll-${campaign.id}`);
    if (y) {
      window.requestAnimationFrame(() => window.scrollTo(0, Number(y) || 0));
      sessionStorage.removeItem(`lsm-cg-scroll-${campaign.id}`);
    }
    const q = sessionStorage.getItem(`lsm-cg-query-${campaign.id}`);
    const c = sessionStorage.getItem(`lsm-cg-cat-${campaign.id}`);
    if (q) setQuery(q);
    if (c) setCategory(c);
  }, [campaign.id, lastPage]);

  useEffect(() => {
    setPage((current) => Math.min(current, lastPage));
  }, [lastPage]);

  useEffect(() => {
    sessionStorage.setItem(`lsm-cg-page-${campaign.id}`, String(page));
  }, [page, campaign.id]);

  useEffect(() => {
    if (!multiPage) return;
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)) {
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTo(page - 1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goTo(page + 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [multiPage, page, lastPage]);

  useEffect(() => {
    if (previewMode || firstPostcardLogged.current || pages.length === 0) return;
    const first = pages[0] || [];
    if (first.length === 0) return;
    firstPostcardLogged.current = true;
    for (const ad of first) {
      track({
        type: "ad_impression",
        campaignId: ad.campaignId,
        placementId: ad.id,
        source: "resident",
        label: `first-postcard-${ad.position}`,
        community,
      });
    }
  }, [pages, previewMode, community]);

  const categories = useMemo(() => {
    const set = new Set(ads.map((ad) => ad.category).filter(Boolean));
    return ["All", ...[...set].sort((a, b) => a.localeCompare(b))];
  }, [ads]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return ads.filter((ad) => {
      if (category !== "All" && ad.category !== category) return false;
      if (!needle) return true;
      const hay = `${ad.name} ${ad.category} ${ad.offerHeadline || ""} ${ad.offerDetails || ""} ${ad.description || ""} ${ad.services || ""}`.toLowerCase();
      return hay.includes(needle);
    });
  }, [ads, category, query]);

  function remember() {
    sessionStorage.setItem(`lsm-cg-page-${campaign.id}`, String(page));
    sessionStorage.setItem(`lsm-cg-scroll-${campaign.id}`, String(window.scrollY));
    sessionStorage.setItem(`lsm-cg-query-${campaign.id}`, query);
    sessionStorage.setItem(`lsm-cg-cat-${campaign.id}`, category);
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!multiPage || event.button !== 0) return;
    // Arm swipe tracking only — do not capture the pointer or re-render yet,
    // otherwise intentional ad clicks/taps never fire navigation.
    dragState.current = {
      active: true,
      dragging: false,
      startX: event.clientX,
      startY: event.clientY,
      delta: 0,
      width: viewportRef.current?.clientWidth || 1,
      pointerId: event.pointerId,
    };
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const state = dragState.current;
    if (!state.active || event.pointerId !== state.pointerId) return;
    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;

    if (!state.dragging) {
      // Let vertical page scroll win when the gesture is clearly vertical.
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
        state.active = false;
        return;
      }
      if (Math.abs(dx) < SWIPE_ARM) return;
      state.dragging = true;
      setDragging(true);
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        /* ignore */
      }
    }

    const atStart = page <= 0 && dx > 0;
    const atEnd = page >= lastPage && dx < 0;
    const delta = atStart || atEnd ? dx * 0.35 : dx;
    state.delta = delta;
    setDragOffset(delta);
  }

  function endDrag(event: ReactPointerEvent<HTMLDivElement>) {
    const state = dragState.current;
    if (!state.active || event.pointerId !== state.pointerId) return;
    const wasDragging = state.dragging;
    const delta = state.delta;
    const threshold = Math.min(SWIPE_PAGE, state.width * 0.16);
    state.active = false;
    state.dragging = false;
    if (wasDragging) {
      setDragging(false);
      setDragOffset(0);
      // Only suppress the synthetic click after a real horizontal swipe.
      suppressClick.current = true;
      if (delta <= -threshold) goTo(page + 1);
      else if (delta >= threshold) goTo(page - 1);
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        /* already released */
      }
    }
  }

  function onTrackClickCapture(event: ReactMouseEvent<HTMLDivElement>) {
    if (!suppressClick.current) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClick.current = false;
  }

  const trackStyle: CSSProperties | undefined = multiPage
    ? {
        transform: `translate3d(calc(${-page * 100}% + ${dragOffset}px), 0, 0)`,
        transition: dragging ? "none" : undefined,
      }
    : undefined;

  function observe(node: HTMLElement | null, ad: GuideAd, surface: "postcard" | "collection") {
    if (!node || previewMode) return;
    const bag = surface === "postcard" ? seenPostcard.current : seenCollection.current;
    if (bag.has(ad.id)) return;

    let timer: number | null = null;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || entry.intersectionRatio < 0.5) {
            if (timer) {
              window.clearTimeout(timer);
              timer = null;
            }
            continue;
          }
          if (timer) continue;
          timer = window.setTimeout(() => {
            timer = null;
            if (bag.has(ad.id)) return;
            if (document.visibilityState !== "visible") return;
            const latest = entry.target.getBoundingClientRect();
            if (latest.width <= 0 || latest.height <= 0) return;
            bag.add(ad.id);
            track({
              type: "ad_impression",
              campaignId: ad.campaignId,
              placementId: ad.id,
              source: "resident",
              label: `${surface}-visible-${ad.id}`,
              community,
            });
            io.disconnect();
          }, 1000);
        }
      },
      { threshold: [0.5] },
    );
    io.observe(node);
  }

  const places = neighbourhoods.length
    ? neighbourhoods.length === 1
      ? neighbourhoods[0]
      : `${neighbourhoods.slice(0, -1).join(", ")} & ${neighbourhoods[neighbourhoods.length - 1]}`
    : campaign.communities || campaign.neighbourhood;

  const monthLabel = formatMonth(campaign.startsOn);

  return (
    <section className="cg">
      <div className="cg-toolbar">
        <Link href={returnHref} className="cg-back">
          ← Community editions
        </Link>
      </div>

      <header className="cg-intro text-center">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#255b39]">
          {campaign.eyebrow || `The ${campaign.neighbourhood} Community Edition`}
        </p>
        <h1 className="mt-2 font-serif text-[clamp(2rem,1rem+4vw,3.75rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[#202820]">
          Hello, Neighbour.
          <span className="block text-[#255b39]">Let&apos;s Support Local.</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-[#202820]/75">
          Discover the businesses, services and special offers proudly serving your community.
        </p>
        <p className="mt-3 text-sm text-[#202820]/60">
          {places}
          {monthLabel ? ` · ${monthLabel}` : ""}
        </p>
        {past ? <p className="mt-2 text-sm text-[#202820]/70">This edition has ended. Businesses remain available; offers may no longer be active.</p> : null}
        <div className="cg-intro-actions">
          <a href="#local-business-directory" className="cg-intro-jump">
            Explore {ads.length} local {ads.length === 1 ? "business" : "businesses"}
            <span aria-hidden="true">↓</span>
          </a>
          <span className="cg-intro-action-note">Or browse the original community postcard below</span>
        </div>
      </header>

      {pages.length > 0 ? (
        <div className={`cg-showcase mt-6${singleCompact ? " is-solo" : ""}${multiPage ? "" : " is-single-page"}`}>
          {multiPage ? (
            <div className="cg-showcase-head">
              <p className="text-sm font-medium text-[#173d2b]">Swipe to discover more local businesses.</p>
              <p className="text-sm text-[#202820]/65">
                Postcard {page + 1} of {pages.length}
              </p>
            </div>
          ) : null}

          <div className={`cg-frame${multiPage ? "" : " cg-frame-static"}`}>
            {multiPage ? (
              <button
                type="button"
                className="cg-nav cg-nav-prev"
                aria-label="Previous postcard"
                disabled={page === 0}
                onClick={() => goTo(page - 1)}
              >
                ‹
              </button>
            ) : null}

            <div
              ref={viewportRef}
              className={`cg-viewport${dragging ? " is-dragging" : ""}`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
            >
              <div
                className="cg-track"
                style={trackStyle}
                onClickCapture={onTrackClickCapture}
              >
                {pages.map((group, index) => {
                  const meta = postcardPageMeta(group);
                  return (
                    <div
                      key={`page-${index}`}
                      className="cg-page"
                      aria-hidden={index !== page}
                      inert={index !== page}
                    >
                      <article className={`cg-postcard cg-count-${Math.min(group.length, 4)}`}>
                        <header className="cg-postcard-head">
                          <span className="cg-postcard-mark" aria-hidden="true">
                            M
                          </span>
                          <div className="cg-postcard-copy">
                            <p className="cg-postcard-brand">Last Stop Mail</p>
                            <p className="cg-postcard-edition">{campaign.name || campaign.neighbourhood}</p>
                          </div>
                          <span className="cg-postage" aria-hidden="true">
                            Local
                          </span>
                        </header>
                        <div className={meta.className}>
                          {group.map((ad) => (
                            <PostcardAd
                              key={ad.id}
                              ad={ad}
                              past={past}
                              onOpen={remember}
                              observe={index === page ? observe : undefined}
                              previewMode={previewMode}
                            />
                          ))}
                        </div>
                      </article>
                    </div>
                  );
                })}
              </div>
            </div>

            {multiPage ? (
              <button
                type="button"
                className="cg-nav cg-nav-next"
                aria-label="Next postcard"
                disabled={page >= lastPage}
                onClick={() => goTo(page + 1)}
              >
                ›
              </button>
            ) : null}
          </div>

          {multiPage ? (
            <div className="cg-dots" role="tablist" aria-label="Postcard pages">
              {pages.map((_, index) => (
                <button
                  key={`dot-${index}`}
                  type="button"
                  role="tab"
                  aria-selected={index === page}
                  aria-label={`Postcard ${index + 1}`}
                  className={`cg-dot ${index === page ? "is-active" : ""}`}
                  onClick={() => goTo(index)}
                />
              ))}
            </div>
          ) : null}
        </div>
      ) : (
        <p className="mt-8 rounded-[1.25rem] bg-[#e7eee4] px-5 py-6 text-center text-sm leading-relaxed text-[#202820]/80">
          Participating businesses will appear here once this community edition is published with live listings.
        </p>
      )}

      <div id="local-business-directory" className="cg-collection mt-10">
        <div className="cg-collection-heading">
          <div>
            <p className="cg-section-eyebrow">Your neighbourhood directory <span aria-hidden="true">·</span> {ads.length} local {ads.length === 1 ? "business" : "businesses"}</p>
            <h2 className="font-serif text-3xl text-[#202820] md:text-4xl">Meet Your Local Businesses.</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#202820]/70">
              Discover the people and businesses behind this edition. Search by name, service or offer.
            </p>
          </div>
          <span className="cg-collection-emblem" aria-hidden="true">M<span>LOCAL EDITION</span></span>
        </div>
        <div className="cg-filter-row mt-4 flex flex-col gap-3 md:flex-row">
          <label className="block flex-1 text-sm text-[#202820]">
            <span className="sr-only">Search businesses</span>
            <input
              type="search"
              enterKeyHint="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="field w-full"
              placeholder="Find a business, service or offer..."
            />
          </label>
          <label className="block text-sm text-[#202820] md:w-56">
            <span className="sr-only">Category</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)} className="field w-full">
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item === "All" ? "All categories" : item}
                </option>
              ))}
            </select>
          </label>
        </div>
        {(query || category !== "All") ? (
          <p className="cg-results-status" role="status" aria-live="polite">
            Showing {filtered.length} of {ads.length} {ads.length === 1 ? "business" : "businesses"}
          </p>
        ) : null}
        {filtered.length === 0 ? (
          <div className="cg-empty-state">
            <p>No businesses match that search.</p>
            <button type="button" className="cg-clear-filters" onClick={() => { setQuery(""); setCategory("All"); }}>
              Clear filters <span aria-hidden="true">↗</span>
            </button>
          </div>
        ) : (
          <ul className="cg-collection-grid mt-5">
            {filtered.map((ad) => (
              <li key={`list-${ad.id}`}>
                <CollectionCard ad={ad} past={past} onOpen={remember} observe={observe} previewMode={previewMode} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
