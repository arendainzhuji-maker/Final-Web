import { todayInEdmonton } from "@/lib/format";
import type { PublicAd, PublicCampaign } from "@/lib/types";
import { AdCard } from "./AdCard";
import { TrackView } from "./TrackView";

export function CampaignView({
  campaign,
  ads,
  preview = false,
  variant = "a",
}: {
  campaign: PublicCampaign;
  ads: PublicAd[];
  preview?: boolean;
  variant?: "a" | "b";
}) {
  const neighbourhood = campaign.neighbourhood.trim() || "your neighbourhood";
  const standard = `Your ${neighbourhood} Offers Are Here.`;
  const stored = campaign.headline.trim();
  const generic =
    !stored || stored === "Your Neighbourhood Has Something Special for You." || stored === "Your Neighbourhood. Your Local Offers.";
  const primary = generic ? standard : stored;
  const headline = variant === "b" && campaign.headlineB?.trim() ? campaign.headlineB : primary;
  const ended = Boolean(campaign.endsOn && campaign.endsOn < todayInEdmonton());

  return (
    <main>
      {preview ? (
        <p className="bg-navy px-4 py-2 text-center text-sm text-white">Preview. Only you can see unpublished changes.</p>
      ) : null}
      {campaign.status === "archived" && !preview ? (
        <p className="px-4 py-2 text-center text-sm text-muted">Past edition. Offers that have ended are marked and are not active.</p>
      ) : null}
      {!preview && campaign.id ? (
        <TrackView campaignId={campaign.id} variant={campaign.headlineB ? variant : undefined} />
      ) : null}

      <section className="shell pb-1 pt-6 md:pt-8">
        <h1 className="max-w-3xl font-serif text-3xl leading-tight text-navy md:text-5xl">{headline}</h1>
        <p className="mt-2 max-w-xl text-base text-muted">Explore businesses and special offers featured on your postcard.</p>
        {ended ? <p className="mt-2 text-sm text-navy">This edition&apos;s offer window has ended.</p> : null}
      </section>

      <section id="discover" className="shell scroll-mt-20 pb-16 pt-4">
        <h2 className="sr-only">Participating businesses</h2>
        {ads.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-navy/15 bg-white px-5 py-10 text-sm text-muted">
            Advertisements for this edition will appear here.
          </p>
        ) : (
          <div className="ad-frame mt-3">
            <div className="ad-grid">
              {ads.map((ad, index) => (
                <AdCard key={ad.id} ad={ad} campaignId={campaign.id} preview={preview} priority={index < 3} lead={index === 0} />
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
