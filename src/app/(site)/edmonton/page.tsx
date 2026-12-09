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
  title: "Direct Mail & Flyer Distribution Edmonton | Last Stop Mail",
  description:
    "Edmonton-based direct mail, flyer distribution, postcard marketing, printing and design, and Neighbourhood Mail for Edmonton, St. Albert, and nearby communities.",
  path: "/edmonton",
});

export default async function EdmontonPage() {
  const slugs = ["edmonton", "st-albert", "west-edmonton"];
  const editions = (await Promise.all(slugs.map((slug) => listDirectory(slug)))).flat();
  const current = editions.filter((edition) => editionIsCurrent(edition.campaign.status, edition.campaign.endsOn));
  const upcoming = (await listUpcomingProjects()).filter((project) => {
    const city = `${project.city} ${project.neighbourhood}`.toLowerCase();
    return city.includes("edmonton") || city.includes("st. albert") || city.includes("st albert");
  });

  return (
    <main className="shell px-4 py-12 md:py-16">
      <JsonLd
        data={[
          serviceJsonLd({
            name: "Direct mail marketing in Edmonton",
            description: "Direct mail planning, printing, and delivery for Edmonton and nearby Alberta communities.",
            path: "/edmonton",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Edmonton", path: "/edmonton" },
          ]),
        ]}
      />
      <Crumbs items={[{ name: "Home", href: "/" }, { name: "Edmonton" }]} />
      <div className="mt-8">
        <PageIntro eyebrow="Edmonton and nearby communities" title="Direct mail for Edmonton neighbourhoods.">
          <p>
            Last Stop Mail is based in Edmonton. Campaigns are planned around the neighbourhoods you want to reach, including St. Albert and other nearby communities. A useful mailing here is rarely “all of Edmonton.” Neighbourhood names and Canada Post routes do not always describe the same streets, and the west end, the mature neighbourhoods, and the towns around the city behave differently.
          </p>
        </PageIntro>
      </div>

      <section className="mt-12 max-w-3xl space-y-4 text-base leading-relaxed text-navy">
        <h2 className="font-serif text-3xl">Where campaigns are organized</h2>
        <p>
          Community editions can be built for St. Albert — including Erin Ridge, Deer Ridge, and Oakmont — and for west Edmonton communities including Rosenthal, Secord, Edgemont, The Grange, and The Hamptons. Those are areas a shared postcard can be planned for. Household counts are confirmed with each campaign.
        </p>
        <p>
          The same services extend to other Edmonton communities, and to Sherwood Park, Spruce Grove, Stony Plain, Leduc, and Fort Saskatchewan when a campaign is booked there. On-foot delivery is confirmed for the specific route. It is not assumed for the whole capital region. Canada Post Neighbourhood Mail is the option when the goal is eligible postal routes rather than a walking drop.
        </p>
        <h2 className="pt-4 font-serif text-3xl">What you can book</h2>
        <p>
          A full campaign covers the plan, the design, the print run, and delivery. Printing can also be ordered on its own, and delivery can be added later. For Neighbourhood Mail, we prepare the bundles and coordinate the drop with Canada Post. Last Stop Mail is not Canada Post, and the points of call on a route follow Canada Post’s rules for that mailing.
        </p>
        <p>
          Shared community postcards are a separate path: several local businesses share one card and the cost of getting it to that community. Industry exclusivity applies inside that campaign when the space is still open, not across the city.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-3xl text-navy">Campaigns you can open</h2>
        {current.length === 0 && upcoming.length === 0 ? (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
            No Edmonton-area edition is listed as active right now. When a community campaign is published, it appears under Local businesses. Printed QR codes from earlier cards keep opening.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {current.map((edition) => (
              <li key={edition.campaign.id}>
                <Link href={editionHref(edition.campaign.slug, edition.campaign.neighbourhood)} className="text-blue">
                  {edition.campaign.name}
                </Link>
                <span className="text-sm text-muted"> · {formatMonth(edition.campaign.startsOn) || edition.campaign.neighbourhood}</span>
              </li>
            ))}
            {upcoming.map((project) => (
              <li key={project.id} className="text-sm text-navy">
                Upcoming: {project.name}
                {project.distributionQty ? ` · Planned distribution ${project.distributionQty}` : ""}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4">
          <Link href="/local/edmonton" className="text-sm font-semibold text-blue">
            Edmonton local businesses
          </Link>
          <span className="text-muted"> · </span>
          <Link href="/local/st-albert" className="text-sm font-semibold text-blue">
            St. Albert local businesses
          </Link>
        </p>
      </section>

      <section className="mt-14">
        <h2 className="font-serif text-3xl text-navy">Edmonton questions</h2>
        <div className="mt-6">
          <FaqList
            items={[
              {
                q: "Can one print run cover St. Albert and Edmonton?",
                a: "The printing can be produced together. Distribution is still planned separately, because a St. Albert walking route and an Edmonton postal route are not the same drop.",
              },
              {
                q: "Do you deliver to apartments?",
                a: "Canada Post Neighbourhood Mail includes the points of call on the selected routes, which can include houses, apartments, farms, and businesses according to Canada Post’s rules for that mailing. On-foot delivery is residential and only where access is permitted. We do not promise every apartment lobby.",
              },
              {
                q: "What happens to on-foot routes in winter?",
                a: "Canada Post delivery continues through the season. An on-foot route is scheduled with the campaign and can be changed if the neighbourhood cannot be walked safely. That decision is made for the job, not by a standing citywide promise.",
              },
              {
                q: "How do I target one neighbourhood?",
                a: "Tell us the community name you use. We map it either to postal routes for Neighbourhood Mail or to a walking area, and we confirm which one fits before anything is printed.",
              },
            ]}
          />
        </div>
      </section>
      <div className="mt-14">
        <QuoteBand href="/quote?city=Edmonton" title="Plan an Edmonton mailing." />
      </div>
    </main>
  );
}
