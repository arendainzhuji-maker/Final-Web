import Link from "next/link";
import { CampaignActions } from "@/components/admin/CampaignActions";
import { NewCampaignForm } from "@/components/admin/NewCampaignForm";
import { editionHref } from "@/lib/communities";
import { listCampaignSummaries } from "@/lib/db";
import { campaignStatusLabel, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function CampaignsPage() {
  const campaigns = (await listCampaignSummaries());
  return (
    <main className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section>
        <h1 className="font-serif text-4xl text-navy">Campaigns</h1>
        <p className="mt-2 text-sm text-ink/65">
          Each edition supports up to 16 advertisements across digital postcards of four. Draft demonstration campaigns stay off public pages and QR destinations.
        </p>
        <div className="mt-6 space-y-3">
          {campaigns.map((campaign) => {
            const demo = /demo|demonstration/i.test(`${campaign.slug} ${campaign.name} ${campaign.neighbourhood}`);
            return (
            <article key={campaign.id} className="rounded-2xl border border-navy/10 bg-white p-4 shadow-card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-ink/45">
                    {campaignStatusLabel(campaign.status)}
                    {demo ? " · Demonstration" : ""}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl text-navy">{campaign.name}</h2>
                  <p className="mt-1 text-sm text-ink/60">
                    {campaign.neighbourhood} · {campaign.filled}/16 advertisements
                    {campaign.startsOn ? ` · ${formatDate(campaign.startsOn)}` : ""}
                    {campaign.unpublished ? " · Unpublished changes" : ""}
                  </p>
                  <p className="mt-1 break-all text-xs text-ink/45">{editionHref(campaign.slug, campaign.neighbourhood)}?src=qr</p>
                  {demo ? (
                    <p className="mt-2 text-xs text-[#8a6232]">
                      Admin-only demonstration records. Keep draft until sample data is replaced with real businesses.
                    </p>
                  ) : null}
                </div>
                <div className="flex items-center gap-2">
                  <Link href={`/admin/preview?campaign=${campaign.id}`} className="btn-quiet">
                    Preview
                  </Link>
                  <Link href={`/admin/campaigns/${campaign.id}`} className="btn">
                    Manage
                  </Link>
                  <CampaignActions id={campaign.id} />
                </div>
              </div>
            </article>
            );
          })}
        </div>
      </section>
      <NewCampaignForm />
    </main>
  );
}
