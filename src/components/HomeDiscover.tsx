import Link from "next/link";
import { communityFor, editionHref } from "@/lib/communities";
import { CONSENT_TEXT, site } from "@/lib/config";
import { editionIsCurrent, formatMonth } from "@/lib/format";
import type { PublicAd, PublicCampaign } from "@/lib/types";
import { AdvertiseSection } from "./AdvertiseSection";
import { HeroCta } from "./HeroCta";
import { NewsletterForm } from "./NewsletterForm";

type Edition = { campaign: PublicCampaign; ads: PublicAd[] };

function placeLine(edition: Edition) {
  const known = communityFor(edition.campaign.slug, edition.campaign.neighbourhood);
  if (!known) return edition.campaign.communities;
  const names = known.neighbourhoods;
  return `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`;
}

export function HomeDiscover({
  editions,
  subscribed = false,
  subError = "",
  inquiry = false,
  inqError = "",
}: {
  editions: Edition[];
  subscribed?: boolean;
  subError?: string;
  inquiry?: boolean;
  inqError?: string;
}) {
  const current = editions.filter((edition) => editionIsCurrent(edition.campaign.status, edition.campaign.endsOn));
  const latest = current[0] || null;
  const choices = current.map((edition) => ({
    name: edition.campaign.name,
    href: editionHref(edition.campaign.slug, edition.campaign.neighbourhood),
  }));

  return (
    <main>
      <section className="shell px-4 pb-10 pt-14 text-center md:pb-16 md:pt-24">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue">Last Stop Mail · Neighbourhood Offers</p>
        <h1 className="mx-auto mt-6 max-w-6xl font-serif text-[3.35rem] leading-[0.94] tracking-[-0.03em] text-navy sm:text-7xl md:text-8xl lg:text-[8.75rem]">
          Local Offers.
          <br />
          Closer to Home.
        </h1>
        <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-muted md:text-lg">
          Discover special offers and local businesses featured in your community.
        </p>
        <div className="mt-8">
          <HeroCta editions={choices} />
        </div>
        <p className="mt-5">
          <Link href="/editions" className="inline-flex min-h-11 items-center text-sm text-muted hover:text-blue">
            Past editions
          </Link>
        </p>
      </section>

      <section id="latest" className="shell scroll-mt-24 px-4 pb-8 text-center">
        {latest ? (
          <div className="mx-auto max-w-xl">
            {latest.campaign.coverPath ? (
              <img
                src={latest.campaign.coverPath.startsWith("/") && !latest.campaign.coverPath.startsWith("/api/") ? latest.campaign.coverPath : `/api/media/${encodeURIComponent(latest.campaign.coverPath)}`}
                alt=""
                width={latest.campaign.coverWidth || undefined}
                height={latest.campaign.coverHeight || undefined}
                className="mx-auto mb-4 block h-20 w-auto max-w-full rounded-xl"
              />
            ) : null}
            <h2 className="font-serif text-2xl text-navy md:text-3xl">Latest Edition — {latest.campaign.neighbourhood}</h2>
            <p className="mt-2 text-sm text-navy">
              {formatMonth(latest.campaign.startsOn) || "Current edition"}
              {placeLine(latest) ? ` · ${placeLine(latest)}` : ""}
            </p>
            <p className="mt-2 text-sm text-muted">Explore local businesses featured in this edition.</p>
            <Link href={editionHref(latest.campaign.slug, latest.campaign.neighbourhood)} className="btn mt-5">
              Explore Edition →
            </Link>
          </div>
        ) : (
          <div className="mx-auto max-w-md">
            <h2 className="font-serif text-2xl text-navy">Latest edition</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">The next neighbourhood edition will be posted here when it is published.</p>
          </div>
        )}
      </section>

      <AdvertiseSection sourcePath="/" inquiry={inquiry} inqError={inqError} />

      <section className="shell px-4 pb-16 text-center">
        <h2 className="font-serif text-3xl text-navy md:text-4xl">Good Local Deals, Straight to Your Inbox.</h2>
        <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-muted">
          Get new neighbourhood offers whenever the next Last Stop Mail edition drops.
        </p>
        <div className="mx-auto max-w-xl text-left">
          <NewsletterForm
            consentText={CONSENT_TEXT}
            address={site.mailingAddress}
            senderEmail={site.inquiriesEmail}
            initialSuccess={subscribed}
            initialError={subError}
          />
        </div>
      </section>
    </main>
  );
}
