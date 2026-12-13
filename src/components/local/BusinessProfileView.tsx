import type { CSSProperties } from "react";
import Link from "next/link";
import { OfferActions } from "@/components/Directory";
import { TrackedLink } from "@/components/TrackedLink";
import { AdLightbox } from "@/components/local/AdLightbox";
import { SurfaceSocietyShowcase } from "@/components/local/SurfaceSocietyShowcase";
import { isSurfaceSociety } from "@/lib/public-visibility";
import { formatDate } from "@/lib/format";
import { phoneHref, publicWebsite } from "@/lib/offer-action";
import { mediaUrl, profileActions, profileTheme } from "@/lib/profile-appearance";
import type { PublicAd, PublicCampaign } from "@/lib/types";

function socialHref(kind: "instagram" | "facebook", value: string | null) {
  if (!value) return "";
  const raw = value.trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  if (kind === "instagram") return `https://instagram.com/${raw.replace(/^@/, "")}`;
  return `https://facebook.com/${raw.replace(/^@/, "")}`;
}

function aboutParagraphs(description: string | null) {
  if (!description) return [];
  return description
    .split(/\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function BusinessProfileView({
  ad,
  campaign,
  campaignHref,
  preview = false,
}: {
  ad: PublicAd;
  campaign: PublicCampaign;
  campaignHref: string;
  area?: string;
  preview?: boolean;
}) {
  const theme = profileTheme(ad);
  const surfaceSociety = isSurfaceSociety(ad.name);
  const heroPhoto = surfaceSociety ? "https://surfacesociety.ca/assets/img/photos/hero.jpg" : theme.photo;
  const { primary, secondary } = profileActions(ad, preview);
  const logo = mediaUrl(ad.logoPath);
  const postcard = !ad.placeholderArt && ad.imagePath ? mediaUrl(ad.imagePath) : "";
  const services = (ad.services || "")
    .split(/[\n,•|]+/)
    .map((item) => item.trim())
    .filter(Boolean);
  const activeOffer = Boolean(ad.offerHeadline) && !ad.offerExpired;
  const editionLabel = campaign.name || campaign.neighbourhood;
  const serviceArea = campaign.communities || campaign.neighbourhood;
  const paragraphs = aboutParagraphs(ad.description);
  const website = publicWebsite(ad.destinationUrl);
  const call = phoneHref(ad.phone);
  const email = (ad.contactEmail || "").trim();
  const instagram = socialHref("instagram", ad.instagram);
  const facebook = socialHref("facebook", ad.facebook);
  const offerHref = `/local/offer/${ad.id}${preview ? "?preview=1" : ""}`;
  const hasContact = Boolean(call || email || website || instagram || facebook || serviceArea);

  const heroStyle = {
    "--bp-primary": theme.primary,
    "--bp-secondary": theme.secondary,
    "--bp-text": theme.text,
    "--bp-overlay": String(theme.overlay),
    "--bp-focal-x": `${theme.focalX}%`,
    "--bp-focal-y": `${theme.focalY}%`,
  } as CSSProperties;

  return (
    <main className="bp-page">
      <div className="bp-shell">
        <div className="bp-toolbar">
          <Link href={campaignHref} className="bp-back">
            ← Back to Local Businesses
          </Link>
          <OfferActions id={ad.id} campaignId={campaign.id} name={ad.name} saveLabel={activeOffer ? "offer" : "business"} />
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
            {serviceArea ? <p className="bp-hero-area">{serviceArea}</p> : null}
          </div>
        </section>

        <div className="bp-layout">
          <div className="bp-intro">
            {(primary || secondary) && (
              <div className="bp-actions">
                {primary ? (
                  primary.track === "contact_click" ? (
                    <TrackedLink className="btn bp-action-primary" href={primary.href} event="contact_click" label={`${primary.key}-${ad.id}`} source="resident">
                      {primary.label}
                    </TrackedLink>
                  ) : (
                    <a className="btn bp-action-primary" href={primary.href} {...(primary.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                      {primary.label}
                      {primary.external || primary.href.startsWith("/go/") ? " ↗" : ""}
                    </a>
                  )
                ) : null}
                {secondary ? (
                  secondary.track === "contact_click" ? (
                    <TrackedLink className="btn-line bp-action-secondary" href={secondary.href} event="contact_click" label={`${secondary.key}-${ad.id}`} source="resident">
                      {secondary.label}
                    </TrackedLink>
                  ) : (
                    <a className="btn-line bp-action-secondary" href={secondary.href} {...(secondary.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                      {secondary.label}
                      {secondary.external || secondary.href.startsWith("/go/") ? " ↗" : ""}
                    </a>
                  )
                ) : null}
              </div>
            )}
          </div>

          <aside className="bp-aside">
            {activeOffer ? (
              <section className="bp-offer">
                <p className="bp-kicker">Featured local offer</p>
                <h2 className="bp-offer-title font-serif">{ad.offerHeadline}</h2>
                {ad.offerDetails ? <p className="bp-copy bp-offer-copy">{ad.offerDetails}</p> : null}
                {ad.offerExpiresOn ? <p className="bp-meta">Ends {formatDate(ad.offerExpiresOn)}</p> : null}
                {(ad.offerInstructions || ad.offerCode || ad.offerTerms) && (
                  <div className="bp-offer-box">
                    {ad.offerInstructions ? <p>{ad.offerInstructions}</p> : null}
                    {ad.offerCode ? <p className="bp-offer-code">{ad.offerCode}</p> : null}
                    {ad.offerTerms ? <p className="bp-meta mt-3">{ad.offerTerms}</p> : null}
                  </div>
                )}
                <div className="bp-offer-actions">
                  {primary ? (
                    primary.track === "contact_click" ? (
                      <TrackedLink className="btn bp-action-primary" href={primary.href} event="contact_click" label={`offer-${primary.key}-${ad.id}`} source="resident">
                        {primary.label}
                      </TrackedLink>
                    ) : (
                      <a className="btn bp-action-primary" href={primary.href} {...(primary.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                        {primary.label}
                      </a>
                    )
                  ) : null}
                  <Link href={offerHref} className="bp-inline-link">
                    View full offer details →
                  </Link>
                </div>
              </section>
            ) : null}

            {hasContact ? (
              <section className="bp-contact">
                <h2 className="bp-section-title font-serif">Contact</h2>
                <ul className="bp-contact-list">
                  {call ? (
                    <li>
                      <span className="bp-contact-label">Phone</span>
                      <TrackedLink href={call} event="contact_click" label={`profile-phone-${ad.id}`} source="resident" className="bp-contact-value">
                        {ad.phone}
                      </TrackedLink>
                    </li>
                  ) : null}
                  {email ? (
                    <li>
                      <span className="bp-contact-label">Email</span>
                      <a className="bp-contact-value" href={`mailto:${email}`}>
                        {email}
                      </a>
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
                  {instagram ? (
                    <li>
                      <span className="bp-contact-label">Instagram</span>
                      <a className="bp-contact-value" href={instagram} target="_blank" rel="noopener noreferrer">
                        @{ad.instagram?.replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")} ↗
                      </a>
                    </li>
                  ) : null}
                  {facebook ? (
                    <li>
                      <span className="bp-contact-label">Facebook</span>
                      <a className="bp-contact-value" href={facebook} target="_blank" rel="noopener noreferrer">
                        View page ↗
                      </a>
                    </li>
                  ) : null}
                  {serviceArea ? (
                    <li>
                      <span className="bp-contact-label">Service area</span>
                      <span className="bp-contact-value is-plain">{serviceArea}</span>
                    </li>
                  ) : null}
                </ul>
              </section>
            ) : null}
          </aside>

          <div className="bp-main">
            {paragraphs.length > 0 ? (
              <section className="bp-section bp-about">
                <h2 className="bp-section-title font-serif">About the Business</h2>
                <div className="bp-prose">
                  {paragraphs.map((part) => (
                    <p key={part.slice(0, 64)} className="bp-copy">
                      {part}
                    </p>
                  ))}
                </div>
              </section>
            ) : null}

            {services.length > 0 ? (
              <section className="bp-section">
                <h2 className="bp-section-title font-serif">Services</h2>
                <ul className="bp-services">
                  {services.map((item) => (
                    <li key={item}>
                      <span className="bp-service-mark" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {surfaceSociety ? <SurfaceSocietyShowcase offerHref={activeOffer ? offerHref : undefined} /> : null}

            {postcard ? (
              <section className="bp-section bp-featured">
                <h2 className="bp-section-title font-serif">As Featured in Your Community Postcard</h2>
                <p className="bp-meta">
                  From {editionLabel}.{" "}
                  <Link href={campaignHref} className="font-semibold text-[#255b39]">
                    Discover other local businesses →
                  </Link>
                </p>
                <div className="bp-ad-wrap">
                  <AdLightbox src={postcard} alt={`${ad.name} postcard advertisement`} width={ad.imageWidth} height={ad.imageHeight} />
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}
