"use client";

import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { editionHref, isExampleDestination } from "@/lib/communities";
import type { DemoKind } from "@/lib/demo-offers";
import { CONSENT_TEXT, site } from "@/lib/config";
import type { PublicAd, PublicCampaign } from "@/lib/types";
import { formatDate, formatMonth } from "@/lib/format";
import { getBusinessWebsiteMedia } from "@/lib/business-website-media";
import { NewsletterForm } from "./NewsletterForm";
import { TrackedLink } from "./TrackedLink";

export type GuideAd = PublicAd & {
  communityName?: string;
  communitySlug?: string;
  city?: string;
  campaignId?: string;
  area?: string;
  demonstration?: boolean;
  illustration?: DemoKind;
};

const SAVED_KEY = "lsm-saved";

export function readSaved() {
  if (typeof window === "undefined") return [] as string[];
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]") as unknown;
    return Array.isArray(parsed) ? [...new Set(parsed.filter((id): id is string => typeof id === "string" && id.trim().length > 0))] : [];
  } catch {
    return [];
  }
}

export function writeSaved(ids: string[]): boolean {
  if (typeof window === "undefined") return false;
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify([...new Set(ids)]));
    window.dispatchEvent(new Event("lsm-saved"));
    return true;
  } catch {
    // Private browsing or browser settings can disable local storage.
    return false;
  }
}

function trackSave(ad: GuideAd, campaignId?: string) {
  const id = ad.campaignId || campaignId;
  if (!id || id === "demo") return;
  void fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      type: "offer_save",
      campaignId: id,
      placementId: ad.id,
      source: "resident",
      label: ad.offerHeadline || ad.name,
      community: ad.communitySlug || "",
    }),
    keepalive: true,
  }).catch(() => {});
}

export function ResidentHero() {
  return (
    <header className="pb-1 pt-3 text-center md:pt-5">
      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#255b39]">Good things grow locally.</p>
      <h1 className="mx-auto mt-2 max-w-4xl font-serif text-[2.15rem] leading-[0.98] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
        <span className="text-[#202820]">Discover Local.</span> <span className="text-[#255b39]">Save Local. Support Local.</span>
      </h1>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#202820]/70">
        Discover exclusive offers and businesses proudly serving your community.
      </p>
    </header>
  );
}

export function CommunityPicker({
  communities,
  current,
}: {
  communities: { slug: string; name: string; city: string }[];
  current?: string;
}) {
  const [open, setOpen] = useState(false);
  const selected = communities.find((community) => community.slug === current);
  const label = selected ? `${selected.name}${selected.city && selected.city !== selected.name ? `, ${selected.city}` : ""}` : "All communities";
  return (
    <section id="communities" className="relative mt-4">
      <button
        type="button"
        className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-white/80 bg-white/80 px-4 text-left shadow-[0_8px_24px_rgba(32,40,32,0.05)]"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="text-[#255b39]" aria-hidden="true">
          <PinIcon />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-[#202820]/60">Explore your community</span>
          <span className="block truncate text-sm font-semibold text-[#255b39]">{label}</span>
        </span>
        <span className="text-sm text-[#255b39]">{open ? "Close" : "Change community"}</span>
      </button>
      {open ? (
        <ul className="absolute z-20 mt-2 max-h-72 w-full overflow-auto rounded-2xl border border-[#d7e4db] bg-white p-2 shadow-[0_16px_40px_rgba(32,40,32,0.12)]">
          <li>
            <Link href="/local" className="flex min-h-11 items-center rounded-xl px-3 text-sm text-[#202820] hover:bg-[#f4f1ea]" onClick={() => setOpen(false)}>
              All communities
            </Link>
          </li>
          {communities.map((community) => (
            <li key={community.slug}>
              <Link
                href={`/local/${community.slug}`}
                aria-current={community.slug === current ? "page" : undefined}
                className="flex min-h-11 items-center justify-between rounded-xl px-3 text-sm text-[#202820] hover:bg-[#f4f1ea]"
                onClick={() => setOpen(false)}
              >
                <span>{community.name}</span>
                <span className="text-[#202820]/50">{community.city}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

export function LocalNewsletter({
  campaignId,
  sourcePath,
  initialSuccess = false,
  initialError = "",
}: {
  campaignId?: string;
  sourcePath: string;
  initialSuccess?: boolean;
  initialError?: string;
}) {
  return (
    <section className="local-newsletter mt-10 rounded-2xl bg-[#173d2b] px-5 py-6 text-[#f4f1ea] sm:px-7">
      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-white/70">Your neighbourhood. Your inbox.</p>
      <h2 className="mt-1 font-serif text-3xl text-white">More Local. More to Discover.</h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/80">
        Stay connected with the latest neighbourhood offers and local business highlights.
      </p>
      <NewsletterForm
        band
        campaignId={campaignId}
        consentText={CONSENT_TEXT}
        address={site.mailingAddress}
        senderEmail={site.inquiriesEmail}
        sourcePath={sourcePath}
        initialSuccess={initialSuccess}
        initialError={initialError}
      />
    </section>
  );
}

export function OfferActions({
  id,
  campaignId,
  name,
  community = "",
  saveLabel = "offer",
  compact = false,
  shareUrl,
}: {
  id: string;
  campaignId: string;
  name: string;
  community?: string;
  saveLabel?: "offer" | "business";
  compact?: boolean;
  shareUrl?: string;
}) {
  const [saved, setSaved] = useState(false);
  const [note, setNote] = useState("");
  const idleLabel = saveLabel === "business" ? "Save Business" : "Save Offer";

  useEffect(() => {
    const sync = () => setSaved(readSaved().includes(id));
    sync();
    window.addEventListener("lsm-saved", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("lsm-saved", sync);
      window.removeEventListener("storage", sync);
    };
  }, [id]);

  async function share() {
    const url = shareUrl
      ? shareUrl.startsWith("http")
        ? shareUrl
        : `${window.location.origin}${shareUrl}`
      : window.location.href;
    if (campaignId !== "demo") {
      void fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ type: "offer_share", campaignId, placementId: id, source: "resident", label: name, community }),
        keepalive: true,
      }).catch(() => {});
    }
    if (navigator.share) {
      try {
        await navigator.share({ title: name, url });
        return;
      } catch (error) {
        // A cancelled native share is intentional; other failures should fall
        // back to the copy-link action instead of silently doing nothing.
        if ((error as { name?: string })?.name === "AbortError") return;
      }
    }
    try {
      const write = navigator.clipboard.writeText(url);
      const timeout = new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error("clipboard")), 800));
      await Promise.race([write, timeout]);
      setNote("Link copied.");
    } catch {
      setNote(url);
    }
  }

  if (compact) {
    return (
      <div className="cg-biz-icons">
        <button
          type="button"
          className="cg-icon-btn"
          aria-label={saved ? "Saved" : idleLabel}
          aria-pressed={saved}
          title={saved ? "Saved" : idleLabel}
          onClick={() => {
            const current = readSaved();
            const nextSaved = !current.includes(id);
            if (!writeSaved(nextSaved ? [id, ...current] : current.filter((item) => item !== id))) {
              setNote("Saving is unavailable in this browser.");
              return;
            }
            setSaved(nextSaved);
            setNote("");
            if (nextSaved) trackSave({ id, name, campaignId } as GuideAd, campaignId);
          }}
        >
          <Bookmark filled={saved} />
        </button>
        <button type="button" className="cg-icon-btn" aria-label="Share" title="Share" onClick={() => void share()}>
          <ShareIcon />
        </button>
        {note ? <span className="cg-biz-feedback" role="status" aria-live="polite">{note}</span> : null}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        className="save-mark inline-flex min-h-11 items-center gap-2 rounded-full border border-[#c9d5c8] bg-white/80 px-4 text-sm font-semibold text-[#173d2b]"
        aria-pressed={saved}
        onClick={() => {
          const current = readSaved();
          const nextSaved = !current.includes(id);
          if (!writeSaved(nextSaved ? [id, ...current] : current.filter((item) => item !== id))) {
            setNote("Saving is unavailable in this browser.");
            return;
          }
          setSaved(nextSaved);
          setNote("");
          if (nextSaved) trackSave({ id, name, campaignId } as GuideAd, campaignId);
        }}
      >
        <Bookmark filled={saved} />
        {saved ? "Saved" : idleLabel}
      </button>
      <button type="button" className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold text-[#255b39]" onClick={() => void share()}>
        Share
      </button>
      {note ? <p role="status" aria-live="polite" className="text-sm text-[#202820]/70">{note}</p> : null}
    </div>
  );
}

export function CampaignBanner({ href, title, detail }: { href?: string; title: string; detail: string }) {
  const body = (
    <>
      <div className="relative z-10 max-w-xl">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-white/70">The community edition</p>
        <h2 className="mt-2 font-serif text-3xl leading-tight text-white sm:text-4xl">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-white/80">{detail}</p>
      </div>
      <div className="banner-papers" aria-hidden="true">
        <div className="banner-paper banner-paper-back" />
        <div className="banner-paper banner-paper-front">
          <span>Your local guide</span>
          <span className="banner-mini-grid" />
        </div>
      </div>
    </>
  );
  if (!href) return <section className="campaign-banner mt-4">{body}</section>;
  return (
    <Link href={href} className="campaign-banner mt-4">
      {body}
    </Link>
  );
}

export function OfferBoard({
  ads,
  past = false,
  campaignId,
  showCommunity = false,
  banner,
  previewHref,
}: {
  ads: GuideAd[];
  past?: boolean;
  campaignId?: string;
  showCommunity?: boolean;
  banner?: ReactNode;
  previewHref?: string;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const categories = useMemo(() => Array.from(new Set(ads.map((ad) => ad.category).filter(Boolean))), [ads]);
  const shown = ads.filter((ad) => {
    const matchesCategory = category === "All" || ad.category === category;
    const text = `${ad.name} ${ad.category} ${ad.description || ""} ${ad.offerHeadline || ""}`.toLowerCase();
    return matchesCategory && (!query.trim() || text.includes(query.trim().toLowerCase()));
  });
  const offers = shown.filter((ad) => activeOffer(ad, past));
  const spotlights = shown.filter((ad) => !activeOffer(ad, past));
  const empty = ads.length === 0;
  return (
    <div>
      <label className="mt-3 block text-sm text-[#202820]">
        <span className="sr-only">Find a business, service or offer</span>
        <input className="field" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a business, service or offer..." />
      </label>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Categories">
        {["All offers", ...categories].map((item) => {
          const value = item === "All offers" ? "All" : item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={category === value}
              className={`offer-chip min-h-10 rounded-full px-3 text-sm ${category === value ? "bg-[#255b39] text-white" : "bg-[#e7eee4] text-[#202820]"}`}
              onClick={() => setCategory(value)}
            >
              {item}
            </button>
          );
        })}
      </div>
      {banner}
      {shown.length === 0 && !empty ? <p className="mt-4 text-sm text-[#202820]/70">No businesses match that search.</p> : null}
      {empty ? (
        <>
          <h2 className="mt-6 font-serif text-2xl text-[#202820]">Featured local offers</h2>
          <div className="mt-3">
            <h3 className="font-serif text-2xl text-[#202820]">Good things are coming to your neighbourhood.</h3>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#202820]/75">
              New local businesses and offers will appear here as community editions become available.
            </p>
            {previewHref ? (
              <Link href={previewHref} className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-[#255b39]">
                Preview the layout with sample cards
              </Link>
            ) : null}
          </div>
          <h2 className="mt-8 font-serif text-2xl text-[#202820]">Participating local businesses</h2>
        </>
      ) : (
        <>
          <OfferGroup title="Featured local offers" ads={offers} past={past} campaignId={campaignId} showCommunity={showCommunity} />
          <OfferGroup title="Participating local businesses" ads={spotlights} past={past} campaignId={campaignId} showCommunity={showCommunity} />
        </>
      )}
    </div>
  );
}

function OfferGroup({
  title,
  ads,
  past,
  campaignId,
  showCommunity,
}: {
  title: string;
  ads: GuideAd[];
  past: boolean;
  campaignId?: string;
  showCommunity: boolean;
}) {
  return (
    <section className="mt-6">
      <h2 className="font-serif text-2xl text-[#202820]">{title}</h2>
      {ads.length > 0 ? (
        <div className="offer-grid mt-3 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {ads.map((ad) => (
            <OfferCard key={ad.id} ad={ad} past={past} campaignId={campaignId} showCommunity={showCommunity} />
          ))}
        </div>
      ) : null}
    </section>
  );
}

function OfferCard({
  ad,
  past,
  campaignId,
  showCommunity,
}: {
  ad: GuideAd;
  past: boolean;
  campaignId?: string;
  showCommunity: boolean;
}) {
  const [saved, setSaved] = useState(false);
  const [mediaFailed, setMediaFailed] = useState(false);
  const [websitePhotoFailed, setWebsitePhotoFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const websiteCover = getBusinessWebsiteMedia(ad.id)?.photos[0];
  const activeWebsiteCover = websiteCover && !websitePhotoFailed ? websiteCover : undefined;
  const coverSrc = activeWebsiteCover?.src
    || (!ad.imagePath ? "" : /^https?:\/\//.test(ad.imagePath) || (ad.imagePath.startsWith("/") && !ad.imagePath.startsWith("/api/"))
      ? ad.imagePath : `/api/media/${encodeURIComponent(ad.imagePath)}`);
  const logoSrc = !ad.logoPath ? "" : /^https?:\/\//.test(ad.logoPath) || (ad.logoPath.startsWith("/") && !ad.logoPath.startsWith("/api/"))
    ? ad.logoPath : `/api/media/${encodeURIComponent(ad.logoPath)}`;
  useEffect(() => {
    const sync = () => setSaved(readSaved().includes(ad.id));
    sync();
    window.addEventListener("lsm-saved", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("lsm-saved", sync);
      window.removeEventListener("storage", sync);
    };
  }, [ad.id]);
  const hasOffer = activeOffer(ad, past);
  return (
    <article className="offer-card flex h-full flex-col overflow-hidden bg-[#fffdf8]">
      <div className={`offer-card-cover${activeWebsiteCover ? " is-fit-photo" : ""}`}
        style={activeWebsiteCover ? { "--offer-cover-photo": `url("${coverSrc}")`, "--offer-focal": activeWebsiteCover.position || "center" } as CSSProperties : undefined}>
        <Link href={cardHref(ad)} className="offer-card-cover-link" aria-label={`View ${ad.name}`}>
          {ad.demonstration ? (
            <DemoArt kind={ad.illustration || "clean"} />
          ) : coverSrc && !mediaFailed ? (
            <img
              src={coverSrc}
              alt={activeWebsiteCover ? activeWebsiteCover.alt : `${ad.name} advertisement`}
              width={ad.imageWidth || 960}
              height={ad.imageHeight || 720}
              loading="lazy"
              decoding="async"
              className="offer-card-cover-image"
              onError={() => activeWebsiteCover ? setWebsitePhotoFailed(true) : setMediaFailed(true)}
            />
          ) : (
            <span className="offer-card-fallback">
              <span className="offer-card-fallback-kicker">Last Stop Mail · Local Business</span>
              <strong>{ad.name}</strong>
              <small>{ad.category || "Community business"}</small>
            </span>
          )}
        </Link>
        {ad.demonstration ? <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[#173d2b]">Demonstration</span> : null}
        <button
          type="button"
          className="save-mark absolute right-2 top-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#173d2b] shadow-[0_6px_16px_rgba(32,40,32,0.12)]"
          aria-pressed={saved}
          aria-label={saved ? `Remove ${ad.name} from saved offers` : `Save ${ad.name}`}
          onClick={() => {
            const current = readSaved();
            const nextSaved = !current.includes(ad.id);
            if (!writeSaved(nextSaved ? [ad.id, ...current] : current.filter((item) => item !== ad.id))) return;
            setSaved(nextSaved);
            if (nextSaved) trackSave(ad, campaignId);
          }}
        >
          <Bookmark filled={saved} />
        </button>
      </div>
      <div className="flex flex-1 flex-col px-4 py-4">
        <div className="flex items-center gap-3">
          {logoSrc && !logoFailed ? (
            <img src={logoSrc} alt="" loading="lazy" onError={() => setLogoFailed(true)}
              className="h-10 w-10 shrink-0 rounded-md bg-white object-contain" />
          ) : null}
          <div className="min-w-0">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#255b39]">{ad.category}</p>
            <h3 className="font-serif text-xl leading-snug text-[#202820]">{ad.name}</h3>
          </div>
        </div>
        {showCommunity && ad.communityName ? <p className="mt-2 text-xs text-[#202820]/60">{ad.communityName}</p> : null}
        {ad.description ? <p className="offer-card-description mt-3 line-clamp-2 text-sm leading-relaxed text-[#202820]/80">{ad.description}</p> : null}
        {hasOffer ? (
          <div className="offer-card-perk">
            <p className="offer-card-perk-label"><span aria-hidden="true">✦</span> Community offer</p>
            <p className="offer-card-perk-value">{ad.offerHeadline}</p>
          </div>
        ) : ad.offerHeadline ? (
          <div className="offer-card-perk is-ended">
            <p className="offer-card-perk-label">Previous offer</p>
            <p className="offer-card-perk-value">{ad.offerHeadline}</p>
            <p className="offer-card-perk-expired">{ad.offerExpiresOn ? `Ended ${formatDate(ad.offerExpiresOn)}` : "This offer is no longer active"}</p>
          </div>
        ) : (
          <p className="offer-card-no-perk">Discover this local business</p>
        )}
        <Link href={cardHref(ad)} className="offer-card-visit">
          {hasOffer ? "View offer details" : "View business"} <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </article>
  );
}

export function CampaignArchive({ campaigns }: { campaigns: { campaign: PublicCampaign }[] }) {
  if (campaigns.length === 0) return null;
  return (
    <section className="mt-10">
      <h2 className="font-serif text-2xl text-[#202820]">Earlier editions</h2>
      <ul className="mt-3 divide-y divide-[#ddd2bc]">
        {campaigns.map(({ campaign }) => (
          <li key={campaign.id}>
            <Link href={editionHref(campaign.slug, campaign.neighbourhood)} className="flex min-h-12 flex-wrap items-baseline justify-between gap-2 py-2 text-[#202820] hover:text-[#255b39]">
              <span>{campaign.name}</span>
              <span className="text-sm text-[#202820]/60">{formatMonth(campaign.startsOn) || "Previous edition"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SavedOffers({ samples = [] }: { samples?: GuideAd[] }) {
  const [ads, setAds] = useState<GuideAd[] | null>(null);

  useEffect(() => {
    let request: AbortController | null = null;
    function refresh() {
      request?.abort();
      const ids = readSaved();
      if (ids.length === 0) {
        setAds([]);
        return;
      }
      const extras = samples.filter((ad) => ids.includes(ad.id));
      const controller = new AbortController();
      request = controller;
      void fetch("/api/local/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ids }),
        signal: controller.signal,
      })
        .then((response) => {
          if (!response.ok) throw new Error("Unable to fetch saved offers");
          return response.json();
        })
        .then((body: { ads?: GuideAd[] }) => {
          if (controller.signal.aborted) return;
          const live = Array.isArray(body.ads) ? body.ads : [];
          const seen = new Set(live.map((ad) => ad.id));
          setAds([...live, ...extras.filter((ad) => !seen.has(ad.id))]);
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted) {
            // Retain any authenticated preview samples when network access fails.
            setAds(extras);
          }
        });
    }
    refresh();
    window.addEventListener("lsm-saved", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      request?.abort();
      window.removeEventListener("lsm-saved", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [samples]);

  if (!ads) return <p className="saved-loading" role="status">Opening your saved offers…</p>;
  if (ads.length === 0) {
    return (
      <div className="saved-empty">
        <span className="saved-empty-icon" aria-hidden="true">
          <svg viewBox="0 0 40 40" fill="none">
            <path d="M12 6h16v28l-8-6-8 6V6z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        </span>
        <h3 className="font-serif">Nothing saved just yet.</h3>
        <p>Browse your community editions and tap the bookmark on any business or offer you want to revisit.</p>
        <Link href="/local" className="btn">Discover Local Offers <span aria-hidden="true">→</span></Link>
      </div>
    );
  }
  return <OfferBoard ads={ads} showCommunity />;
}

function cardHref(ad: GuideAd) {
  const preview = ad.demonstration ? "?preview=1" : "";
  if (ad.offerHeadline) return `/local/offer/${ad.id}${preview}`;
  return `/local/business/${ad.id}${preview}`;
}

function activeOffer(ad: PublicAd, past: boolean) {
  return Boolean(ad.offerHeadline) && !past && !ad.offerExpired;
}

function Bookmark({ filled }: { filled: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.4">
      <path d="M4 2.5h8v11L8 11 4 13.5v-11z" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
      <circle cx="12" cy="3.5" r="1.75" />
      <circle cx="12" cy="12.5" r="1.75" />
      <circle cx="4" cy="8" r="1.75" />
      <path d="M5.6 7.2 10.4 4.3M5.6 8.8l4.8 2.9" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M9 16s5-4.2 5-8a5 5 0 1 0-10 0c0 3.8 5 8 5 8z" />
      <circle cx="9" cy="8" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function DemoArt({ kind }: { kind: DemoKind }) {
  const tones: Record<DemoKind, [string, string]> = {
    clean: ["#f3efe4", "#c9d5c4"],
    heat: ["#e7e1d4", "#8ea18d"],
    fit: ["#dfe7da", "#255b39"],
    market: ["#f6f1e4", "#c4a47b"],
    dental: ["#eef3ef", "#698779"],
    cafe: ["#f4efe6", "#244c34"],
  };
  const [from, to] = tones[kind];
  return (
    <svg viewBox="0 0 80 64" className="h-full w-full" role="img" aria-label="Demonstration illustration">
      <rect width="80" height="64" fill={from} />
      <rect x="8" y="10" width="28" height="36" rx="1" fill={to} opacity="0.85" />
      <rect x="40" y="18" width="30" height="22" rx="1" fill="#fffdf8" />
      <rect x="44" y="24" width="18" height="2" fill={to} />
      <rect x="44" y="30" width="12" height="2" fill="#c9d5c4" />
    </svg>
  );
}
