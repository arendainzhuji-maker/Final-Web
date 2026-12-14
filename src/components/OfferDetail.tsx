"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { readSaved, writeSaved } from "./Directory";
import type { OfferButton } from "@/lib/offer-action";

export type OfferImage = {
  src: string;
  width: number;
  height: number;
  postcard: boolean;
  alt: string;
};

export function OfferDetail({
  id,
  name,
  categoryLabel,
  headline,
  support,
  details,
  instruction,
  code,
  terms,
  description,
  phone,
  phoneLink,
  area,
  campaignId,
  community,
  demonstration,
  spotlight,
  expired,
  ended,
  image,
  logo,
  host,
  primary,
  secondary,
  businessHref,
  back,
  exploreHref,
}: {
  id: string;
  name: string;
  categoryLabel: string;
  headline: string[];
  support: string | null;
  details: string | null;
  instruction: string | null;
  code: string | null;
  terms: string | null;
  description: string | null;
  phone: string | null;
  phoneLink: string;
  area: string;
  campaignId: string;
  community: string;
  demonstration: boolean;
  spotlight: boolean;
  expired: boolean;
  ended: string | null;
  image: OfferImage | null;
  logo: string | null;
  host: string;
  primary: OfferButton | null;
  secondary: OfferButton | null;
  businessHref: string;
  back: string;
  exploreHref: string;
}) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState("");
  const [open, setOpen] = useState(false);
  const [stick, setStick] = useState(false);
  const ctaRef = useRef<HTMLDivElement>(null);
  const showOffer = !spotlight && !expired;
  const action = showOffer ? primary : null;

  useEffect(() => {
    const node = ctaRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setStick(!entry.isIntersecting), { threshold: 0.5 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [action]);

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

  function track(type: OfferButton["track"] | "offer_save" | "offer_share", label: string) {
    if (!type || campaignId === "demo") return;
    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ type, campaignId, placementId: id, source: "resident", label, community }),
      keepalive: true,
    });
  }

  function toggleSave() {
    const current = readSaved();
    const next = !current.includes(id);
    if (!writeSaved(next ? [id, ...current] : current.filter((item) => item !== id))) return;
    setSaved(next);
    if (next) track("offer_save", headline[0] || name);
  }

  async function share() {
    const url = window.location.href;
    track("offer_share", name);
    if (navigator.share) {
      try {
        await navigator.share({ title: name, url });
        return;
      } catch {
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setNote("Link copied.");
    } catch {
      setNote(url);
    }
  }

  async function copyCode() {
    if (!code) return;
    let ok = false;
    try {
      const write = navigator.clipboard.writeText(code);
      const timeout = new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error("clipboard")), 800));
      await Promise.race([write, timeout]);
      ok = true;
    } catch {
      ok = false;
    }
    setCopied(ok);
    setNote(ok ? "Copied. This does not redeem the offer." : `Promotional code: ${code}`);
    track("code_copy", code);
  }

  function press(button: OfferButton) {
    if (button.preview) {
      setNote("Demonstration preview. This website is not published.");
      return;
    }
    if (button.scroll) {
      document.getElementById("redeem")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (button.copy) void copyCode();
    else if (button.track && !button.href?.startsWith("/go/")) track(button.track, button.label);
  }

  return (
    <main className="offer-page mx-auto w-full max-w-[760px] px-4 pb-28 pt-2 sm:px-6 sm:pt-4">
      <div className="flex items-center justify-between gap-3">
        <Link href={back} className="inline-flex min-h-11 items-center text-sm font-medium text-[#202820]">
          ← Back to local offers
        </Link>
        <div className="flex items-center">
          <button type="button" className="save-mark inline-flex h-11 w-11 items-center justify-center text-[#202820]" aria-pressed={saved} aria-label={saved ? `Remove ${name} from saved offers` : `Save ${name}`} onClick={toggleSave}>
            <Bookmark filled={saved} />
          </button>
          <button type="button" className="inline-flex h-11 w-11 items-center justify-center text-[#202820]" aria-label={`Share ${name}`} onClick={() => void share()}>
            <ShareIcon />
          </button>
        </div>
      </div>
      {demonstration ? <p className="offer-demo">Demonstration preview. This offer is not published.</p> : null}

      {image ? (
        image.postcard ? (
          <button type="button" className="offer-postcard" onClick={() => setOpen(true)} aria-label={`Enlarge ${name} advertisement`}>
            <img src={image.src} alt={image.alt} width={image.width} height={image.height} />
          </button>
        ) : (
          <div className="offer-frame">
            <img src={image.src} alt={image.alt} width={image.width} height={image.height} />
            {host ? <span className="offer-host">{host}</span> : null}
          </div>
        )
      ) : null}

      {categoryLabel ? <p className="offer-kicker">{categoryLabel}</p> : null}

      {expired ? (
        <>
          <h1 className="offer-title">This offer has ended</h1>
          <p className="mt-3 text-base leading-relaxed text-[#202820]">{ended}</p>
        </>
      ) : spotlight ? (
        <h1 className="offer-title">{name}</h1>
      ) : (
        <h1 className="offer-title">
          {headline[0]}
          {headline.slice(1).map((line) => (
            <span key={line} className="offer-support">
              {line}
            </span>
          ))}
          {support ? <span className="offer-support">{support}</span> : null}
        </h1>
      )}

      <Link href={businessHref} className="offer-business">
        <span className="offer-logo">
          {logo ? <img src={logo} alt="" /> : <Mark />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[0.98rem] font-semibold text-[#202820]">{name}</span>
          <span className="block truncate text-sm text-[#202820]/55">Proudly serving your community</span>
        </span>
        <Chevron />
      </Link>

      {action ? (
        <div ref={ctaRef}>
          <Action button={action} onPress={press} />
        </div>
      ) : null}
      {showOffer && secondary ? <Action button={secondary} onPress={press} secondary /> : null}
      {expired ? (
        <Link href={businessHref} className="offer-cta">
          View the business →
        </Link>
      ) : null}

      {showOffer && details ? (
        <section id="offer-story" className="offer-block">
          <h2>A little more about this offer.</h2>
          <p>{details}</p>
        </section>
      ) : null}

      {showOffer && (instruction || code) ? (
        <section id="redeem" className="offer-redeem">
          <h2>How to redeem</h2>
          {instruction ? <p>{instruction}</p> : null}
          {code ? (
            <div className="offer-code">
              <span>{code}</span>
              <button type="button" className={copied ? "is-copied" : ""} onClick={() => void copyCode()}>
                {copied ? "Copied" : "Copy code"}
              </button>
            </div>
          ) : null}
        </section>
      ) : null}

      <section className="offer-block">
        <h2>{spotlight ? "Services and contact." : "Meet your local business."}</h2>
        {description ? <p>{description}</p> : null}
        {spotlight && area ? <p>{area}</p> : null}
        <div className="offer-contact">
          {phoneLink ? (
            <a href={phoneLink} onClick={() => track("contact_click", name)}>
              <PhoneIcon /> Contact business
            </a>
          ) : (
            <span />
          )}
          <Link href={businessHref}>Learn more →</Link>
        </div>
      </section>

      {phone && !phoneLink ? <p className="mt-3 text-sm text-[#202820]">{phone}</p> : null}
      {terms && showOffer ? <p className="offer-terms">{terms}</p> : null}
      {note ? <p className="offer-note">{note}</p> : null}

      <Link href={exploreHref} className="offer-closer">
        <span className="offer-closer-title">Good Things Grow Locally.</span>
        <span className="mt-1 block text-sm text-white/80">Discover more offers in your community.</span>
        <span className="mt-2 block text-sm font-semibold">Explore more offers →</span>
      </Link>

      {action && stick ? (
        <div className="offer-sticky">
          <button type="button" className="offer-sticky-more" aria-label="More about this offer" onClick={() => document.getElementById("redeem")?.scrollIntoView({ behavior: "smooth", block: "start" })}>
            <ChevronDown />
          </button>
          <Action button={action} onPress={press} />
        </div>
      ) : null}

      {open && image ? (
        <dialog className="offer-lightbox" open onClick={() => setOpen(false)}>
          <button type="button" className="offer-lightbox-close" aria-label="Close advertisement" onClick={() => setOpen(false)}>
            Close
          </button>
          <img src={image.src} alt={image.alt} onClick={(event) => event.stopPropagation()} />
        </dialog>
      ) : null}
    </main>
  );
}

function Action({ button, onPress, secondary = false }: { button: OfferButton; onPress: (button: OfferButton) => void; secondary?: boolean }) {
  const className = secondary ? "offer-cta offer-cta-line" : "offer-cta";
  const label = (
    <>
      {button.label} {button.external || button.cta === "website" ? <span aria-hidden="true">↗</span> : <span aria-hidden="true">→</span>}
    </>
  );
  if (button.copy || button.scroll || button.preview || !button.href) {
    return (
      <button type="button" className={className} onClick={() => onPress(button)}>
        {label}
      </button>
    );
  }
  return (
    <a className={className} href={button.href} target={button.external ? "_blank" : undefined} rel={button.external ? "noreferrer" : undefined} onClick={() => onPress(button)}>
      {label}
    </a>
  );
}

function Bookmark({ filled }: { filled: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.4">
      <path d="M4 2.5h8v11L8 11 4 13.5v-11z" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <circle cx="6" cy="12" r="2" />
      <circle cx="17" cy="7" r="2" />
      <circle cx="17" cy="17" r="2" />
      <path d="M8 11.2 15 8.2M8 12.8l7 2.8" />
    </svg>
  );
}

function Chevron() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="text-[#202820]/45" aria-hidden="true">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

function ChevronDown() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M8 4h3l1 4-2 1a12 12 0 0 0 5 5l1-2 4 1v3c0 1-1 2-2 2C10 18 6 8 6 6c0-1 1-2 2-2z" />
    </svg>
  );
}

function Mark() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3c.4 3.4 1.7 5.4 4.8 6.6C13.7 11 12.4 13 12 16.4 11.6 13 10.3 11 7.2 9.6 10.3 8.4 11.6 6.4 12 3z" fill="#255b39" />
      <path d="M17.2 13.2c.2 1.5.8 2.4 2.2 3-1.4.6-2 1.5-2.2 3-.2-1.5-.8-2.4-2.2-3 1.4-.6 2-1.5 2.2-3z" fill="#255b39" />
    </svg>
  );
}
