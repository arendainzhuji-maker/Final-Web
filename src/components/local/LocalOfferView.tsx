"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { OfferActions } from "@/components/Directory";
import { TrackedLink } from "@/components/TrackedLink";
import { AdLightbox } from "@/components/local/AdLightbox";
import { SurfaceSocietyShowcase } from "@/components/local/SurfaceSocietyShowcase";
import { isSurfaceSociety } from "@/lib/public-visibility";
import { formatDate } from "@/lib/format";
import { phoneHref, offerPresentation, publicWebsite, redemptionNotes } from "@/lib/offer-action";
import { mediaUrl, profileTheme } from "@/lib/profile-appearance";
import type { PublicAd } from "@/lib/types";

export function LocalOfferView({
  ad,
  area,
  community,
  campaignId,
  expired,
  campaignHref,
  businessHref,
  preview = false,
}: {
  ad: PublicAd;
  area: string;
  community: string;
  campaignId: string;
  expired: boolean;
  campaignHref: string;
  businessHref: string;
  preview?: boolean;
}) {
  const theme = profileTheme(ad);
  const surfaceSociety = isSurfaceSociety(ad.name);
  const heroPhoto = surfaceSociety ? "https://surfacesociety.ca/assets/img/photos/hero.jpg" : theme.photo;
  const logo = mediaUrl(ad.logoPath);
  const art = !ad.placeholderArt && ad.imagePath ? mediaUrl(ad.imagePath) : "";
  const call = phoneHref(ad.phone);
  const website = publicWebsite(ad.destinationUrl);
  const presentation = expired || !ad.offerHeadline ? { primary: null, secondary: null, host: "" } : offerPresentation(ad, ad.id);
  const instruction = ad.offerInstructions || redemptionNotes(ad).filter((note) => note !== ad.offerDetails).join(" ");
  const heroStyle = {
    "--bp-primary": theme.primary,
    "--bp-secondary": theme.secondary,
    "--bp-text": theme.text,
    "--bp-overlay": String(theme.overlay),
    "--bp-focal-x": `${theme.focalX}%`,
    "--bp-focal-y": `${theme.focalY}%`,
  } as CSSProperties;

  return (
    <main className="bp-page lo-page">
      <div className="bp-shell">
        <div className="bp-toolbar">
          <Link href={campaignHref} className="bp-back">
            ← Back to community edition
          </Link>
          <OfferActions id={ad.id} campaignId={campaignId} name={ad.name} saveLabel="offer" />
        </div>

        <section className={`bp-hero bp-hero-${theme.style}${heroPhoto ? " has-photo" : ""}${surfaceSociety ? " ss-front" : ""}`} style={heroStyle}>
          {surfaceSociety ? (
            <div className="ss-front-media" style={{ "--ss-front-photo": `url("${heroPhoto}")` } as CSSProperties}>
              <img
                className="ss-front-image"
                src={heroPhoto}
                alt="Surface Society charcoal marble epoxy flooring with a glossy reflective finish"
                width={1100}
                height={1333}
                decoding="async"
                fetchPriority="high"
              />
              <span className="ss-front-caption">Featured metallic epoxy project</span>
            </div>
          ) : heroPhoto ? (
            <div className="bp-hero-photo" style={{ backgroundImage: `url(${heroPhoto})` }} aria-hidden="true" />
          ) : null}
          <div className="bp-hero-wash" aria-hidden="true" />
          <div className="bp-hero-glow" aria-hidden="true" />
          <div className="bp-hero-pattern" aria-hidden="true" />
          <div className="bp-hero-paper" aria-hidden="true" />
          <div className="bp-hero-inner">
            {logo ? <img src={logo} alt="" className="bp-hero-logo" /> : null}
            {ad.category ? <p className="bp-hero-category">{ad.category}</p> : null}
            <h1 className="bp-hero-name font-serif">{ad.name}</h1>
            {ad.tagline ? <p className="bp-hero-tagline">{ad.tagline}</p> : null}
            {area ? <p className="bp-hero-area">{area}</p> : null}
          </div>
        </section>

        <div className="bp-layout">
          <div className="bp-main">
            <section className={`bp-offer lo-offer${expired ? " is-ended" : ""}`}>
              <p className="bp-kicker">{expired ? "Offer ended" : "Local offer"}</p>
              {expired ? (
                <>
                  <h2 className="bp-offer-title font-serif">This offer is no longer active</h2>
                  <p className="bp-copy bp-offer-copy">
                    {ad.offerExpiresOn
                      ? `This offer from ${ad.name} ended ${formatDate(ad.offerExpiresOn)}. The business profile remains available.`
                      : `This offer from ${ad.name} is no longer active. The business profile remains available.`}
                  </p>
                </>
              ) : (
                <>
                  <h2 className="bp-offer-title font-serif">{ad.offerHeadline || ad.name}</h2>
                  {ad.offerDetails ? <p className="bp-copy bp-offer-copy">{ad.offerDetails}</p> : null}
                  {ad.offerExpiresOn ? <p className="bp-meta">Ends {formatDate(ad.offerExpiresOn)}</p> : null}
                  {(instruction || ad.offerCode || ad.offerTerms) && (
                    <div className="bp-offer-box">
                      {instruction ? (
                        <p>
                          <strong>How to redeem:</strong> {instruction}
                        </p>
                      ) : null}
                      {ad.offerCode ? <p className="bp-offer-code">{ad.offerCode}</p> : null}
                      {ad.offerTerms ? <p className="bp-meta mt-3">{ad.offerTerms}</p> : null}
                    </div>
                  )}
                </>
              )}

              <div className="bp-offer-actions">
                {!expired && presentation.primary?.href && presentation.primary.track === "contact_click" ? (
                  <TrackedLink
                    className="btn bp-action-primary"
                    href={presentation.primary.href}
                    event="contact_click"
                    label={`offer-cta-${ad.id}`}
                    source="resident"
                  >
                    {presentation.primary.label}
                  </TrackedLink>
                ) : null}
                {!expired && presentation.primary?.href && presentation.primary.track !== "contact_click" ? (
                  <a
                    className="btn bp-action-primary"
                    href={presentation.primary.href}
                    target={presentation.primary.external ? "_blank" : undefined}
                    rel={presentation.primary.external ? "noopener noreferrer" : undefined}
                  >
                    {presentation.primary.label}
                    {presentation.primary.external ? " ↗" : ""}
                  </a>
                ) : null}
                {!expired && presentation.primary?.copy && ad.offerCode ? (
                  <button
                    type="button"
                    className="btn bp-action-primary"
                    onClick={() => {
                      void navigator.clipboard.writeText(ad.offerCode || "").catch(() => {});
                    }}
                  >
                    {presentation.primary.label}
                  </button>
                ) : null}
                {call && presentation.primary?.cta !== "call" ? (
                  <TrackedLink className="btn-line bp-action-secondary" href={call} event="contact_click" label={`offer-phone-${ad.id}`} source="resident">
                    Call {ad.name}
                  </TrackedLink>
                ) : null}
                <Link href={businessHref} className="btn-line bp-action-secondary">
                  View Business Profile →
                </Link>
              </div>
            </section>

            {surfaceSociety ? <SurfaceSocietyShowcase /> : null}

            {ad.description ? (
              <section className="bp-section bp-about">
                <h2 className="bp-section-title font-serif">About {ad.name}</h2>
                <div className="bp-prose">
                  {ad.description
                    .split(/\n+/)
                    .map((part) => part.trim())
                    .filter(Boolean)
                    .map((part) => (
                      <p key={part.slice(0, 64)} className="bp-copy">
                        {part}
                      </p>
                    ))}
                </div>
              </section>
            ) : null}

            {art ? (
              <section className="bp-section bp-featured">
                <h2 className="bp-section-title font-serif">Advertisement</h2>
                <div className="bp-ad-wrap">
                  <AdLightbox src={art} alt={`${ad.name} advertisement`} width={ad.imageWidth} height={ad.imageHeight} />
                </div>
              </section>
            ) : null}
          </div>

          <aside className="bp-aside">
            <section className="bp-contact">
              <h2 className="bp-section-title font-serif">Get in touch</h2>
              <ul className="bp-contact-list">
                {call ? (
                  <li>
                    <span className="bp-contact-label">Phone</span>
                    <TrackedLink href={call} event="contact_click" label={`offer-side-phone-${ad.id}`} source="resident" className="bp-contact-value">
                      {ad.phone}
                    </TrackedLink>
                  </li>
                ) : null}
                {website ? (
                  <li>
                    <span className="bp-contact-label">Website</span>
                    <a className="bp-contact-value" href={`/go/${ad.id}${preview ? "?preview=1" : ""}`} target="_blank" rel="noopener noreferrer">
                      Visit website ↗
                    </a>
                  </li>
                ) : null}
                {area ? (
                  <li>
                    <span className="bp-contact-label">Serving</span>
                    <span className="bp-contact-value is-plain">{area}</span>
                  </li>
                ) : null}
              </ul>
              <Link href={businessHref} className="bp-inline-link" style={{ marginTop: "1rem" }}>
                Explore the full business profile →
              </Link>
              <Link href={campaignHref} className="bp-inline-link" style={{ marginTop: "0.55rem" }} data-community={community}>
                More local businesses →
              </Link>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
