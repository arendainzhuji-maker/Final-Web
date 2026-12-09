import type { Metadata } from "next";
import Link from "next/link";
import { Crumbs, FaqList, PageIntro, QuoteBand } from "@/components/marketing";
import { JsonLd } from "@/components/JsonLd";
import { editionHref } from "@/lib/communities";
import { listDirectory, listUpcomingProjects } from "@/lib/db";
import { editionIsCurrent, formatMonth } from "@/lib/format";
import { breadcrumbJsonLd, pageMeta, serviceJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMeta({
  title: "Direct Mail & Flyer Delivery Calgary | Last Stop Mail",
  description:
    "Postcard advertising, flyer delivery, printing and design, and Canada Post Neighbourhood Mail for Calgary businesses. Coordinated from Edmonton with local route planning.",
  path: "/calgary",
});

export default async function CalgaryPage() {
  const editions = (await listDirectory("calgary"));
  const current = editions.filter((edition) => editionIsCurrent(edition.campaign.status, edition.campaign.endsOn));
  const upcoming = (await listUpcomingProjects()).filter((project) => `${project.city} ${project.neighbourhood}`.toLowerCase().includes("calgary"));

  return (
    <main className="shell px-4 py-12 md:py-16">
      <JsonLd
        data={[
          serviceJsonLd({
            name: "Direct mail marketing in Calgary",
            description: "Neighbourhood direct mail, printing, and coordinated delivery for Calgary businesses.",
            path: "/calgary",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Calgary", path: "/calgary" },
          ]),
        ]}
      />
      <Crumbs items={[{ name: "Home", href: "/" }, { name: "Calgary" }]} />
      <div className="mt-8">
        <PageIntro eyebrow="Calgary" title="Direct mail planned around Calgary communities, not the whole city at once.">
          <p>
            Calgary is large enough that a first mailing usually has to choose. An inner-city service area, a northwest neighbourhood, and a new community in the south are different campaigns. Last Stop Mail plans the piece and the drop for the communities a business actually serves.
          </p>
        </PageIntro>
      </div>

      <section className="mt-12 max-w-3xl space-y-4 text-base leading-relaxed text-navy">
        <h2 className="font-serif text-3xl">How Calgary distribution is handled</h2>
        <p>
          Last Stop Mail is based in Edmonton and serves Calgary as a mailing area. Printing and Canada Post preparation are coordinated from Edmonton, and Neighbourhood Mail then moves through Canada Post’s network onto the eligible routes you select. That is how a campaign can reach several Calgary communities in one mailing, with walking routes booked only where coverage fits.
        </p>
        <p>
          On-foot flyer and door hanger delivery in Calgary is offered only when the neighbourhood, the quantity, and access line up. If they do not, the quote stays with Canada Post rather than a route we cannot walk. Coverage is part of the reply to your inquiry. It is not automatic because the business has a Calgary address.
        </p>
        <h2 className="pt-4 font-serif text-3xl">Shared cards stay inside one community</h2>
        <p>
          A local business awareness project features businesses on one postcard for one community. A shop in the northwest is not placed on a card that is delivered across the south unless that business serves the community being mailed. Industry exclusivity, when a category is still open, applies inside that campaign only.
        </p>
        <p>
          Residents who scan the card land on a Last Stop Mail page for that campaign. Until a Calgary edition is published, the local page stays empty rather than filling the grid with sample listings.
        </p>
        <p>
          Nearby communities such as Airdrie, Cochrane, Okotoks, and Chestermere can be planned as their own mailings. They are not bundled into a Calgary drop unless you ask for those routes.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-3xl text-navy">Calgary campaigns</h2>
        {current.length === 0 && upcoming.length === 0 ? (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
            No Calgary campaign is published yet. When one is, it will be listed on the Calgary local page with the participating businesses. Ask for a quote if you want the next one built around your area.
          </p>
        ) : (
          <ul className="mt-4 space-y-3 text-sm text-navy">
            {current.map((edition) => (
              <li key={edition.campaign.id}>
                <Link href={editionHref(edition.campaign.slug, edition.campaign.neighbourhood)} className="font-medium text-blue">
                  {edition.campaign.name}
                </Link>
                {formatMonth(edition.campaign.startsOn) ? ` · ${formatMonth(edition.campaign.startsOn)}` : ""}
              </li>
            ))}
            {upcoming.map((project) => (
              <li key={project.id}>
                Upcoming: {project.name}
                {project.startsOn ? ` · ${formatMonth(project.startsOn)}` : ""}
                {project.distributionQty ? ` · Planned distribution ${project.distributionQty}` : ""}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4">
          <Link href="/local/calgary" className="text-sm font-semibold text-blue">
            Open the Calgary local page
          </Link>
        </p>
      </section>

      <section className="mt-14">
        <h2 className="font-serif text-3xl text-navy">Calgary questions</h2>
        <div className="mt-6">
          <FaqList
            items={[
              {
                q: "Can I mail only one part of Calgary?",
                a: "Yes. Neighbourhood Mail is chosen by postal route, and an on-foot drop is limited to the walking area we confirm. You do not have to buy a citywide mailing.",
              },
              {
                q: "Is someone walking Calgary every week?",
                a: "No. On-foot coverage is decided per campaign. If a walker is not the right fit, we quote Canada Post Neighbourhood Mail instead of implying a route exists.",
              },
              {
                q: "Can a Calgary business join an Edmonton postcard?",
                a: "Only if that business serves the community on the card. Campaigns are built around one community, and a category can be held for a single business in that edition when it is still available.",
              },
              {
                q: "How will residents see the offer after the card is recycled?",
                a: "The QR code opens the campaign page for that community. The page remains online after the drop, with expired offers marked as ended. Opening it is a visit, not a purchase.",
              },
            ]}
          />
        </div>
      </section>
      <div className="mt-14">
        <QuoteBand href="/quote?city=Calgary" title="Plan a Calgary mailing." />
      </div>
    </main>
  );
}
