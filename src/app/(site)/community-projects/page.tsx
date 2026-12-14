import type { Metadata } from "next";
import Link from "next/link";
import { CommunityFaq } from "@/components/community/CommunityFaq";
import { ProjectGallery } from "@/components/community/ProjectGallery";
import { JsonLd } from "@/components/JsonLd";
import { TrackView } from "@/components/TrackView";
import { TrackedLink } from "@/components/TrackedLink";
import { communityFaqItems } from "@/lib/community-faq";
import { site } from "@/lib/config";
import { listContent } from "@/lib/content";
import { getFeaturedPublic, listUpcomingProjects } from "@/lib/db";
import { formatMonthRange } from "@/lib/format";
import { mediaPublicUrl } from "@/lib/media-url";
import { breadcrumbJsonLd, faqJsonLd, pageMeta, serviceJsonLd } from "@/lib/seo";

const title = "Shared Postcard Advertising & Community Projects | Last Stop Mail";
const description = "Affordable shared postcard advertising for local businesses in Edmonton, Calgary, and St. Albert. Community postcard marketing with industry exclusivity and digital offer pages.";
const quoteHref = "/quote?service=Local%20business%20awareness%20project";

export const dynamic = "force-dynamic";
export const metadata: Metadata = pageMeta({ title, description, path: "/community-projects" });

export default async function CommunityProjectsPage() {
  const [upcoming, showcase, featured] = await Promise.all([
    listUpcomingProjects(),
    listContent("showcase", true),
    getFeaturedPublic(),
  ]);
  const customPhoto = showcase.find((item) => item.meta.slot === "community" && item.imagePath);
  const artwork = featured?.campaign.frontArtPath || featured?.campaign.coverPath;
  const artworkUrl = artwork ? mediaPublicUrl(artwork) : null;

  return (
    <main>
      <TrackView type="service_view" label="/community-projects" audience="advertiser" />
      <JsonLd data={[
        serviceJsonLd({ name: "Local business awareness projects", description, path: "/community-projects", serviceType: "Shared postcard advertising" }),
        breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Community projects", path: "/community-projects" }]),
        faqJsonLd(communityFaqItems),
      ]} />

      <section className="shell grid items-center gap-8 px-4 pb-10 pt-10 md:grid-cols-2 md:gap-12 md:pb-14 md:pt-16">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">Local Business Awareness Projects</p>
          <h1 className="mt-4 font-serif text-4xl leading-[1.1] text-[#202820] sm:text-5xl lg:text-6xl">One postcard.<br /><span className="text-[#255b39]">A whole community.</span></h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#202820]/75 md:text-lg">Reach nearby households alongside other local businesses. We handle the design, printing and delivery, and feature your business online.</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <TrackedLink href={quoteHref} event="quote_click" label="feature-business" className="btn w-full sm:w-auto">Have Your Business Featured →</TrackedLink>
            <a href="#projects" className="btn-line w-full sm:w-auto">See Upcoming Projects</a>
          </div>
          <p className="mt-5 text-sm text-[#202820]/75">Looking for local services and deals? <Link href="/local" className="inline-flex min-h-11 items-center font-semibold text-[#255b39] underline underline-offset-4">Explore Local Offers →</Link></p>
        </div>
        <figure className="overflow-hidden rounded-[1.5rem] bg-[#e7eee4]">
          <img src={customPhoto?.imagePath ? mediaPublicUrl(customPhoto.imagePath) : "/images/print-product-spread.jpg"} alt={customPhoto?.subtitle || "Printed marketing materials and postcards"} className="aspect-[4/3] w-full object-cover md:aspect-[5/4]" decoding="async" />
        </figure>
      </section>

      <section className="border-y border-[#ddd2bc] bg-[#e7eee4]">
        <ul className="shell grid gap-4 px-4 py-6 sm:grid-cols-3 sm:gap-6">
          {[
            ["Shared cost", "Split the printing and delivery investment."],
            ["One business per industry", "Subject to category availability and campaign terms."],
            ["Print + online", "Design, delivery and digital exposure included."],
          ].map(([heading, body]) => (
            <li key={heading}><h2 className="font-serif text-xl text-[#173d2b]">{heading}</h2><p className="mt-1 text-sm leading-relaxed text-[#202820]/75">{body}</p></li>
          ))}
        </ul>
      </section>

      <section id="projects" className="shell scroll-mt-28 px-4 py-10 md:py-14">
        <h2 className="font-serif text-3xl leading-tight text-[#202820] md:text-4xl">Find an Opportunity in Your Community.</h2>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-[#202820]/70">See which projects are accepting businesses and check availability for your industry.</p>
        {upcoming.length === 0 ? (
          <div className="mt-5 rounded-[1rem] bg-[#e7eee4] px-6 py-6">
            <h3 className="font-serif text-2xl text-[#173d2b]">Let us know where you work.</h3>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#202820]/80">
              We can tell you about the next project and category availability.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <TrackedLink href="/quote?service=Local%20business%20awareness%20project" event="quote_click" label="future-interest" className="btn">
                Check Availability
              </TrackedLink>
              <a href={`mailto:${site.inquiriesEmail}`} className="btn-line">
                Get in Touch
              </a>
            </div>
          </div>
        ) : (
          <ul className="cp-opportunity mt-6">
            {upcoming.map((project) => {
              const city = project.city || project.neighbourhood || project.name;
              const communityLine = project.communities.trim();
              const window = formatMonthRange(project.startsOn, project.endsOn);
              const availability = project.industries.trim() || "Accepting Businesses";

              return (
                <li key={project.id} className="cp-opportunity-card">
                  <p className="cp-opportunity-status">{availability}</p>
                  <h3 className="cp-opportunity-title font-serif text-[#202820]">{city}</h3>
                  {communityLine ? (
                    <p className="cp-opportunity-meta">
                      <span className="cp-opportunity-label">Communities</span>
                      {communityLine}
                    </p>
                  ) : null}
                  {window ? (
                    <p className="cp-opportunity-meta">
                      <span className="cp-opportunity-label">Estimated distribution</span>
                      {window}
                    </p>
                  ) : null}
                  {project.distributionQty ? (
                    <p className="cp-opportunity-meta">
                      <span className="cp-opportunity-label">Planned household coverage</span>
                      {project.distributionQty}
                    </p>
                  ) : null}
                  <div className="cp-opportunity-actions">
                    <TrackedLink
                      href="/quote?service=Local%20business%20awareness%20project"
                      event="quote_click"
                      label={`availability-${project.slug}`}
                      className="btn"
                    >
                      Check Availability
                    </TrackedLink>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

      </section>

      <section id="how-it-works" className="border-y border-[#ddd2bc] bg-[#f7f4ec]">
        <div className="shell grid items-center gap-8 px-4 py-10 md:grid-cols-2 md:gap-12 md:py-14">
          <div>
            <h2 className="font-serif text-3xl leading-tight text-[#202820] md:text-4xl">How it works.</h2>
            <ol className="mt-5 space-y-5">
              {[
                ["Choose your community", "Check availability for your industry in an upcoming project."],
                ["Approve your ad", "We design your advertisement and prepare the shared postcard."],
                ["Reach local households", "We coordinate distribution. Residents can scan the QR code to explore your business and offers online."],
              ].map(([heading, body], i) => (
                <li key={heading} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#255b39] text-sm font-semibold text-white">{i + 1}</span>
                  <div><h3 className="font-semibold text-[#202820]">{heading}</h3><p className="mt-1 text-sm leading-relaxed text-[#202820]/75">{body}</p></div>
                </li>
              ))}
            </ol>
          </div>
          <figure className="overflow-hidden rounded-[1.25rem] border border-[#ddd2bc] bg-white p-3">
            <img src={artworkUrl || "/images/printing/postcards.jpg"} alt={artworkUrl ? "Published Last Stop Mail community postcard artwork" : "Example printed postcards"} loading="lazy" decoding="async" className="aspect-[11/6] w-full rounded-lg object-contain" />
            <figcaption className="flex flex-wrap items-center justify-between gap-2 px-2 pt-2 text-sm text-[#202820]/75">
              <span>{artworkUrl ? "A published community edition" : "Postcard format example"}</span>
              <Link href="/local" className="inline-flex min-h-11 items-center font-semibold text-[#255b39] underline underline-offset-4">Explore local offers →</Link>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="shell px-4 pt-10 md:pt-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><h2 className="font-serif text-3xl text-[#202820]">Explore our community projects.</h2><p className="mt-2 text-sm text-[#202820]/75">Browse published editions or see our planned communities.</p></div>
          <Link href="/editions" className="btn-line">View Published Editions →</Link>
        </div>
        <details className="mt-5 rounded-[1rem] border border-[#ddd2bc]">
          <summary className="min-h-12 cursor-pointer px-5 py-4 font-semibold text-[#255b39]">See planned communities</summary>
          <ProjectGallery heading={false} />
        </details>
      </section>

      <CommunityFaq />

      <section className="shell px-4 pb-14">
        <div className="rounded-[1.5rem] bg-[#173d2b] px-6 py-9 text-center text-white">
          <h2 className="font-serif text-3xl md:text-4xl">Ready to reach your community?</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-white/85">Tell us your industry and location. We’ll help you find the right project.</p>
          <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <TrackedLink href={quoteHref} event="quote_click" label="final-availability" className="btn w-full bg-white text-[#255b39] hover:bg-[#e7eee4] sm:w-auto">Check Availability in Your City →</TrackedLink>
            <a href={`mailto:${site.inquiriesEmail}`} className="inline-flex min-h-11 items-center px-4 font-semibold text-white underline underline-offset-4">Get in Touch</a>
          </div>
        </div>
      </section>
    </main>
  );
}
