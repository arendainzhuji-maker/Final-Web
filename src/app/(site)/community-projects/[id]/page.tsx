import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectLightbox } from "@/components/community/ProjectLightbox";
import { JsonLd } from "@/components/JsonLd";
import { Crumbs } from "@/components/marketing";
import { TrackView } from "@/components/TrackView";
import { TrackedLink } from "@/components/TrackedLink";
import { listContent } from "@/lib/content";
import { listPublicCampaigns } from "@/lib/db";
import {
  editionPortfolioProjects,
  findPortfolioProject,
  studioPortfolioProjects,
} from "@/lib/portfolio-projects";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

const featureHref = "/quote?service=Local%20business%20awareness%20project";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const project = await resolveProject(id);
  if (!project) {
    return pageMeta({
      title: "Community Project | Last Stop Mail",
      description: "Community project details from Last Stop Mail.",
      path: `/community-projects/${id}`,
      noindex: true,
    });
  }
  const location = [project.city, project.neighbourhoods]
    .filter(Boolean)
    .filter((value, index, list) => list.indexOf(value) === index)
    .join(" · ");
  const description =
    project.description ||
    `Local Business Awareness Project in ${location || project.title}. Shared postcard advertising for neighbourhood businesses with Last Stop Mail.`;
  return pageMeta({
    title: `${project.title} | Community Project | Last Stop Mail`,
    description,
    path: `/community-projects/${project.id}`,
  });
}

async function resolveProject(id: string) {
  const studio = studioPortfolioProjects((await listContent("project", true)));
  const editions = editionPortfolioProjects(
    (await listPublicCampaigns()),
    new Set(studio.map((item) => item.slug).filter(Boolean)),
  );
  return findPortfolioProject(id, studio, editions);
}

export default async function CommunityProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await resolveProject(id);
  if (!project) notFound();

  const hasArt = Boolean(project.frontImage || project.backImage);
  const location = [project.city, project.neighbourhoods]
    .filter(Boolean)
    .filter((value, index, list) => list.indexOf(value) === index)
    .join(" · ");
  const communities = project.neighbourhoods || project.city;
  const showBusinessesComingSoon = !project.businesses && !project.localHref;

  return (
    <main className="shell px-4 py-12 md:py-16">
      <TrackView type="service_view" label={`/community-projects/${project.id}`} audience="advertiser" />
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Community projects", path: "/community-projects" },
            { name: project.title, path: `/community-projects/${project.id}` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Event",
            name: project.title,
            description:
              project.description ||
              `Local Business Awareness Project for ${location || "Alberta"} households.`,
            eventStatus:
              project.status === "Past Project"
                ? "https://schema.org/EventScheduled"
                : "https://schema.org/EventScheduled",
            eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
            location: {
              "@type": "Place",
              name: location || project.title,
              address: {
                "@type": "PostalAddress",
                addressLocality: project.city || "Alberta",
                addressRegion: "AB",
                addressCountry: "CA",
              },
            },
            organizer: {
              "@type": "Organization",
              name: "Last Stop Mail",
              url: "https://laststopmail.com",
            },
            offers: {
              "@type": "Offer",
              url: `https://laststopmail.com${featureHref}`,
              availability: "https://schema.org/InStock",
              description: "Inquire to have your business featured on this community postcard campaign.",
            },
          },
        ]}
      />
      <Crumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Community projects", href: "/community-projects" },
          { name: project.title },
        ]}
      />

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[#255b39]">{project.status}</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight text-[#202820] md:text-5xl">{project.title}</h1>
          {location ? <p className="mt-3 text-sm text-[#255b39]">{location}</p> : null}
          {project.date ? (
            <p className="mt-1 text-sm text-[#202820]/70">
              {/spring|summer|fall|autumn|winter|\d{4}/i.test(project.date)
                ? `Estimated distribution: ${project.date}`
                : project.date}
            </p>
          ) : null}

          <dl className="mt-6 space-y-2 text-sm text-[#202820]">
            {project.households ? (
              <div>
                <dt className="inline font-medium">Campaign reach: </dt>
                <dd className="inline">{project.households}</dd>
              </div>
            ) : null}
            {project.businessCount != null ? (
              <div>
                <dt className="inline font-medium">Participating businesses: </dt>
                <dd className="inline">{project.businessCount}</dd>
              </div>
            ) : null}
            {project.deliveryMethod ? (
              <div>
                <dt className="inline font-medium">Delivery method: </dt>
                <dd className="inline">{project.deliveryMethod}</dd>
              </div>
            ) : null}
          </dl>

          {project.description ? (
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#202820]/80">{project.description}</p>
          ) : null}

          {communities ? (
            <section className="mt-8 max-w-xl">
              <h2 className="font-serif text-2xl text-[#202820]">Targeted Communities</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#202820]/75">{communities}</p>
            </section>
          ) : null}

          {showBusinessesComingSoon ? (
            <section className="mt-8 max-w-xl rounded-[1.35rem] border border-[#d7e4db] bg-[#f7f4ec] p-5 sm:p-6">
              <h2 className="font-serif text-2xl text-[#202820]">Participating Businesses — Coming Soon</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#202820]/75">
                Local businesses will be listed here as they join this community postcard campaign.
              </p>
              <TrackedLink
                href={featureHref}
                event="quote_click"
                label={`feature-${project.slug || project.id}`}
                className="btn mt-5"
              >
                Get Your Business Featured →
              </TrackedLink>
            </section>
          ) : null}

          <div className="mt-8 flex flex-wrap gap-3">
            {project.localHref ? (
              <Link href={project.localHref} className="btn">
                Explore Local Businesses →
              </Link>
            ) : null}
            {!showBusinessesComingSoon ? (
              <TrackedLink href={featureHref} event="quote_click" label={`feature-${project.slug || project.id}`} className="btn">
                Get Your Business Featured →
              </TrackedLink>
            ) : null}
            <Link href="/community-projects#projects" className="btn-line">
              Back to portfolio
            </Link>
          </div>
        </div>

        {hasArt ? (
          <ProjectLightbox
            title={project.title}
            front={project.frontImage}
            back={project.backImage}
            photos={project.photos}
          />
        ) : (
          <aside className="rounded-[1.35rem] border border-dashed border-[#c5d4c0] bg-[#f7f4ec] px-6 py-10 text-center">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[#255b39]">Campaign postcard</p>
            <p className="mt-3 font-serif text-2xl text-[#202820]">Artwork coming soon</p>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#202820]/70">
              Postcard designs for this edition will appear here once artwork is ready. No placeholder designs are shown.
            </p>
          </aside>
        )}
      </div>
    </main>
  );
}
