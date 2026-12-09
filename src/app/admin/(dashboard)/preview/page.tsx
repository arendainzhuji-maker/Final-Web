import Link from "next/link";
import { CampaignPreview } from "@/components/admin/CampaignPreview";
import { getEditor, listCampaignSummaries } from "@/lib/db";
import { campaignStatusLabel } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function PreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ campaign?: string }>;
}) {
  const params = await searchParams;
  const campaigns = (await listCampaignSummaries());
  const selectedId = campaigns.some((campaign) => campaign.id === params.campaign)
    ? params.campaign!
    : campaigns.find((campaign) => /demo|demonstration/i.test(`${campaign.slug} ${campaign.name}`))?.id ||
      campaigns[0]?.id ||
      "";
  const editor = selectedId ? (await getEditor(selectedId)) : null;

  return (
    <main className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl text-navy">Campaign preview</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Evaluate postcard layout, offer cards and advertiser rotation for 4–16 businesses without changing the public rotation counter.
        </p>
      </div>

      <form method="get" className="flex flex-wrap items-end gap-3">
        <label className="text-sm text-navy">
          Campaign
          <select name="campaign" defaultValue={selectedId} className="field mt-1 min-w-[18rem]">
            {campaigns.length === 0 ? <option value="">No campaigns yet</option> : null}
            {campaigns.map((campaign) => (
              <option key={campaign.id} value={campaign.id}>
                {campaign.name} · {campaignStatusLabel(campaign.status)} · {campaign.filled} ads
                {/demo|demonstration/i.test(`${campaign.slug} ${campaign.name}`) ? " · Demo" : ""}
              </option>
            ))}
          </select>
        </label>
        <button className="btn" type="submit">
          Load
        </button>
        {editor ? (
          <Link href={`/admin/campaigns/${editor.campaign.id}`} className="btn-quiet">
            Edit campaign
          </Link>
        ) : null}
      </form>

      {editor ? (
        <CampaignPreview campaign={editor.campaign} placements={editor.placements} />
      ) : (
        <p className="rounded-2xl border border-dashed border-navy/15 bg-white px-5 py-8 text-sm text-muted">
          Create a campaign with advertisements to use the preview tools.
        </p>
      )}
    </main>
  );
}
