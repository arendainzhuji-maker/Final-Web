import Link from "next/link";
import { getAnalytics, listCampaignSummaries, listCommunities, listPlacementOptions } from "@/lib/db";
import { percent } from "@/lib/format";

export const dynamic = "force-dynamic";

function cleanDate(value: string | undefined) {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ campaign?: string; community?: string; advertiser?: string; from?: string; to?: string }>;
}) {
  const params = await searchParams;
  const campaigns = (await listCampaignSummaries());
  const advertisers = (await listPlacementOptions());
  const selected = campaigns.some((campaign) => campaign.id === params.campaign) ? params.campaign : "";
  const communityOptions = (await listCommunities());
  const community = communityOptions.some((item) => item.name === params.community) ? params.community || "" : "";
  const advertiser = advertisers.some((item) => item.id === params.advertiser) ? params.advertiser || "" : "";
  let from = cleanDate(params.from);
  let to = cleanDate(params.to);
  if (from && to && from > to) {
    const swap = from;
    from = to;
    to = swap;
  }
  const stats = (await getAnalytics({
    campaignId: selected || undefined,
    neighbourhood: community || undefined,
    placementId: advertiser || undefined,
    from: from || undefined,
    to: to || undefined,
  }));
  const cards = [
    ["Edition visits", String(stats.visits)],
    ["QR visits", String(stats.qrVisits)],
    ["Unique visitors", String(stats.uniqueVisitors)],
    ["Advertisement clicks", String(stats.clicks)],
    ["Unique advertisement clicks", String(stats.uniqueClicks)],
    ["Qualified impressions", String(stats.impressions)],
    ["Unique exposed sessions", String(stats.uniqueImpressions)],
    ["First-postcard appearances", String(stats.firstPostcardImpressions)],
    ["Engagement rate", percent(stats.engagedVisitors, stats.uniqueVisitors)],
    ["Offer-code copies", String(stats.codeCopies)],
    ["Newsletter submissions", String(stats.signups)],
    ["Advertising inquiries", String(stats.inquiries)],
    ["Quote button clicks", String(stats.website.quoteClicks)],
    ["Quote form starts", String(stats.website.formStarts)],
    ["Resident directory visits", String(stats.website.residentVisits)],
    ["Service page visits", String(stats.website.serviceViews)],
    ["Phone and email clicks", String(stats.website.contactClicks)],
    ["Profile views", String(stats.website.profileViews)],
    ["Offer views", String(stats.website.offerViews)],
    ["Outbound website clicks", String(stats.website.outboundClicks)],
    ["Saved offers", String(stats.website.savedOffers)],
    ["Offer shares", String(stats.website.offerShares)],
    ["Returning visitors", String(stats.website.returningVisitors)],
    ["Verified redemptions", "Not recorded"],
  ];

  return (
    <main>
      <div>
        <h1 className="font-serif text-4xl text-navy">Performance</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Edition visits are landing-page views. QR visits are the ones that arrived with src=qr on the postcard link. Profile views, offer views, saved offers, outbound clicks, and returning visitors are engagement, not redemptions or sales. Quote clicks and service-page visits are counted across the marketing site for the selected dates. A click is not a customer.
        </p>
      </div>
      <form method="get" className="mt-5 flex flex-wrap items-end gap-2">
        <label className="text-sm text-navy">
          Campaign
          <select name="campaign" defaultValue={selected} className="field mt-1">
            <option value="">All campaigns</option>
            {campaigns.map((campaign) => (
              <option key={campaign.id} value={campaign.id}>
                {campaign.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-navy">
          Community
          <select name="community" defaultValue={community} className="field mt-1">
            <option value="">All communities</option>
            {communityOptions.map((item) => (
              <option key={item.id}>{item.name}</option>
            ))}
          </select>
        </label>
        <label className="text-sm text-navy">
          Advertiser
          <select name="advertiser" defaultValue={advertiser} className="field mt-1">
            <option value="">All advertisers</option>
            {advertisers.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} · {item.campaign}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-navy">
          From
          <input name="from" type="date" defaultValue={from} className="field mt-1" />
        </label>
        <label className="text-sm text-navy">
          To
          <input name="to" type="date" defaultValue={to} className="field mt-1" />
        </label>
        <button className="btn">Show</button>
      </form>
      <p className="mt-3 max-w-2xl text-sm text-muted">
        The advertiser filter changes click and code-copy counts. Visits, newsletter submissions, and inquiries stay at the edition level. Dates use the America/Edmonton calendar.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, value]) => (
          <article key={label} className="rounded-2xl border border-navy/10 bg-white p-5 shadow-card">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-2 font-serif text-3xl text-navy tabular-nums">{value}</p>
          </article>
        ))}
      </div>

      <h2 className="mt-10 font-serif text-2xl text-navy">By campaign</h2>
      <div className="mt-3 overflow-x-auto rounded-2xl border border-navy/10 bg-white">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="text-sm text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Edition</th>
              <th className="px-4 py-3 font-medium">Visits</th>
              <th className="px-4 py-3 font-medium">QR visits</th>
              <th className="px-4 py-3 font-medium">Unique clicks</th>
              <th className="px-4 py-3 font-medium">Engagement</th>
              <th className="px-4 py-3 font-medium">Code copies</th>
              <th className="px-4 py-3 font-medium">Newsletter</th>
              <th className="px-4 py-3 font-medium">Inquiries</th>
            </tr>
          </thead>
          <tbody>
            {stats.campaigns.map((campaign) => (
              <tr key={campaign.id} className="border-t border-navy/5">
                <td className="px-4 py-3">
                  <Link href={`/admin?campaign=${campaign.id}`} className="text-navy underline-offset-2 hover:text-blue hover:underline">
                    {campaign.name}
                  </Link>
                </td>
                <td className="px-4 py-3 tabular-nums">{campaign.visits}</td>
                <td className="px-4 py-3 tabular-nums">{campaign.qrVisits}</td>
                <td className="px-4 py-3 tabular-nums">{campaign.uniqueClicks}</td>
                <td className="px-4 py-3 tabular-nums">{percent(campaign.engagedVisitors, campaign.uniqueVisitors)}</td>
                <td className="px-4 py-3 tabular-nums">{campaign.codeCopies}</td>
                <td className="px-4 py-3 tabular-nums">{campaign.signups}</td>
                <td className="px-4 py-3 tabular-nums">{campaign.inquiries}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-10 font-serif text-2xl text-navy">Headline test</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
        These are visits to each published headline. The dashboard records the counts and does not declare a winner. A small sample is not a result. Advertisement order is changed in the campaign editor, not by an automatic shuffle.
      </p>
      {stats.headlines.length === 0 ? (
        <p className="mt-3 text-sm text-muted">No alternate headline is published.</p>
      ) : (
        <div className="mt-3 space-y-3">
          {stats.headlines.map((test) => (
            <article key={test.id} className="rounded-2xl border border-navy/10 bg-white p-5">
              <h3 className="font-medium text-navy">{test.name}</h3>
              <p className="mt-2 text-sm text-navy">A · {test.aVisits} visits · {test.aLabel}</p>
              <p className="mt-1 text-sm text-navy">B · {test.bVisits} visits · {test.bLabel}</p>
            </article>
          ))}
        </div>
      )}

      <h2 className="mt-10 font-serif text-2xl text-navy">Advertiser exposure</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
        Qualified impressions require at least 50% of an advertisement visible for one continuous second while the page is active. Hidden postcard pages are not counted. First-postcard appearances track fair rotation exposure. Clicks alone do not determine placement priority.
      </p>
      <div className="mt-3 overflow-x-auto rounded-2xl border border-navy/10 bg-white">
        <table className="w-full min-w-[920px] text-left text-sm">
          <thead className="text-sm text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Business</th>
              <th className="px-4 py-3 font-medium">Campaign</th>
              <th className="px-4 py-3 font-medium">Impressions</th>
              <th className="px-4 py-3 font-medium">Unique exposed</th>
              <th className="px-4 py-3 font-medium">First postcard</th>
              <th className="px-4 py-3 font-medium">Clicks</th>
              <th className="px-4 py-3 font-medium">Unique clicks</th>
              <th className="px-4 py-3 font-medium">Profile views</th>
              <th className="px-4 py-3 font-medium">Offer views</th>
            </tr>
          </thead>
          <tbody>
            {stats.businesses.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-muted" colSpan={9}>
                  No advertiser exposure recorded yet.
                </td>
              </tr>
            ) : (
              stats.businesses.map((business) => (
                <tr key={business.id} className="border-t border-navy/5">
                  <td className="px-4 py-3 text-navy">{business.name}</td>
                  <td className="px-4 py-3 text-muted">{business.campaign}</td>
                  <td className="px-4 py-3 tabular-nums">{business.impressions}</td>
                  <td className="px-4 py-3 tabular-nums">{business.uniqueImpressions}</td>
                  <td className="px-4 py-3 tabular-nums">{business.firstPostcard}</td>
                  <td className="px-4 py-3 tabular-nums">{business.clicks}</td>
                  <td className="px-4 py-3 tabular-nums">{business.uniqueClicks}</td>
                  <td className="px-4 py-3 tabular-nums">{business.profileViews}</td>
                  <td className="px-4 py-3 tabular-nums">{business.offerViews}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
