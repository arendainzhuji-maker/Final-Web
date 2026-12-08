import type { Metadata } from "next";
import { LocalNewsletter, ResidentHero, SavedOffers } from "@/components/Directory";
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
    <main className="shell px-4 pb-10">
      <ResidentHero />
      <h2 className="mt-4 font-serif text-2xl text-[#202820]">Saved offers</h2>
      <SavedOffers samples={samples} />
      <LocalNewsletter sourcePath="/local/saved" />
    </main>
  );
}
