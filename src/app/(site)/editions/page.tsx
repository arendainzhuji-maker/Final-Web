import type { Metadata } from "next";
import Link from "next/link";
import { communityFor, communities, editionHref } from "@/lib/communities";
import { listPublicCampaigns } from "@/lib/db";
import { editionIsCurrent, formatMonth, todayInEdmonton } from "@/lib/format";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMeta({
  title: "Past Editions | Last Stop Mail",
  description: "Browse published Last Stop Mail neighbourhood editions across Edmonton, St. Albert, Calgary, and nearby communities.",
  path: "/editions",
});

export default async function EditionsPage() {
  const today = todayInEdmonton();
  const editions = (await listPublicCampaigns());
  const groups = communities.map((community) => ({
    ...community,
    editions: editions.filter(
      (edition) =>
        edition.campaign.slug.startsWith(`${community.slug}-`) ||
        edition.campaign.neighbourhood.trim().toLowerCase() === community.name.toLowerCase(),
    ),
  }));
  const listed = new Set(groups.flatMap((group) => group.editions.map((edition) => edition.campaign.id)));
  const other = editions.filter((edition) => !listed.has(edition.campaign.id));

  return (
    <main className="shell px-4 py-12 md:py-16">
      <h1 className="font-serif text-4xl text-navy md:text-5xl">Past editions</h1>
      <p className="mt-3 max-w-lg text-muted">Published neighbourhood editions stay at their original addresses.</p>
      <div className="mt-10 space-y-10">
        {[...groups, { name: "Other", slug: "other", neighbourhoods: [] as string[], editions: other }]
          .filter((group) => group.editions.length > 0)
          .map((group) => (
            <section key={group.slug}>
              <h2 className="font-serif text-2xl text-navy">{group.name}</h2>
              <ul className="mt-4 divide-y divide-[#d7e4db]">
                {group.editions.map((edition) => {
                  const current = editionIsCurrent(edition.campaign.status, edition.campaign.endsOn, today);
                  const ended = Boolean(edition.campaign.endsOn && edition.campaign.endsOn < today);
                  const known = communityFor(edition.campaign.slug, edition.campaign.neighbourhood);
                  return (
                    <li key={edition.campaign.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                      <div>
                        <Link href={editionHref(edition.campaign.slug, edition.campaign.neighbourhood)} className="font-medium text-navy hover:text-blue">
                          {edition.campaign.name}
                        </Link>
                        <p className="mt-1 text-sm text-muted">
                          {formatMonth(edition.campaign.startsOn) || "Date not set"}
                          {known ? ` · ${known.neighbourhoods.join(", ")}` : ""}
                        </p>
                      </div>
                      <p className="text-sm text-navy">{ended ? "Offers ended" : current ? "Current" : "Past edition"}</p>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        {editions.length === 0 ? <p className="text-sm text-muted">No editions have been published yet.</p> : null}
      </div>
    </main>
  );
}
