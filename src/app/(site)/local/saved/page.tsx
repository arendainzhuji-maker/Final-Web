import type { Metadata } from "next";
import Link from "next/link";
import { LocalNewsletter, SavedOffers } from "@/components/Directory";
import { LocalComingSoon } from "@/components/local/LocalComingSoon";
import { demonstrationAds } from "@/lib/demo-offers";
import { canPreviewLocalGuide, isLocalGuideComingSoon } from "@/lib/local-guide";
import { allowDemonstration } from "@/lib/preview";
import { pageMeta } from "@/lib/seo";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMeta({
  title: isLocalGuideComingSoon() ? "Community Editions Coming Soon | Last Stop Mail" : "Saved Offers | Last Stop Mail",
  description: isLocalGuideComingSoon()
    ? "Neighbourhood business guides from Last Stop Mail are coming soon."
    : "Offers you saved while browsing local businesses. Saved on this device only.",
  path: "/local/saved",
  noindex: true,
});

export default async function SavedOffersPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const params = await searchParams;
  const session = params.preview === "1" ? await getSession() : null;
  if (isLocalGuideComingSoon() && !canPreviewLocalGuide(params.preview, session)) {
    return <LocalComingSoon sourcePath="/local/saved" />;
  }
  const samples = allowDemonstration(params.preview, session) ? demonstrationAds() : [];
  return (
    <main className="saved-page shell px-4 pb-12">
      <section className="saved-intro" aria-labelledby="saved-page-title">
        <div className="saved-intro-copy">
          <p className="saved-eyebrow">Your collection · Last Stop Mail</p>
          <h1 id="saved-page-title" className="font-serif">The local offers you <em>love.</em></h1>
          <p>Keep the businesses and neighbourhood offers that caught your eye, all in one place. Saved privately on this device.</p>
          <Link href="/local" className="btn saved-browse">Explore Local Businesses <span aria-hidden="true">→</span></Link>
        </div>
        <div className="saved-intro-art" aria-hidden="true">
          <div className="saved-art-card saved-art-back"><span>LAST STOP MAIL</span></div>
          <div className="saved-art-card saved-art-front">
            <span>LOCAL FAVOURITES</span>
            <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <path d="M13 7h22v34L24 33l-11 8V7z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>
      </section>
      <section className="saved-content" aria-labelledby="saved-heading">
        <div className="saved-section-header">
          <div>
            <p className="saved-eyebrow">Your saved collection</p>
            <h2 id="saved-heading" className="font-serif">Saved offers</h2>
          </div>
          <p>Your selections stay on this browser unless you remove them.</p>
        </div>
        <SavedOffers samples={samples} />
      </section>
      <LocalNewsletter sourcePath="/local/saved" />
    </main>
  );
}
