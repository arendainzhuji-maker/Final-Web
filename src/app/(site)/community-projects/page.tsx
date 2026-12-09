import type { Metadata } from "next";
import { BeyondMailbox } from "@/components/community/BeyondMailbox";
import { CommunityFaq } from "@/components/community/CommunityFaq";
import { CommunityTimeline } from "@/components/community/CommunityTimeline";
import { ProjectGallery } from "@/components/community/ProjectGallery";
import { JsonLd } from "@/components/JsonLd";
import PostcardShowcase from "@/components/PostcardShowcase";
import { TrackView } from "@/components/TrackView";
import { TrackedLink } from "@/components/TrackedLink";
import { communityFaqItems } from "@/lib/community-faq";
import { site } from "@/lib/config";
import { listUpcomingProjects } from "@/lib/db";
import { formatMonthRange } from "@/lib/format";
import { breadcrumbJsonLd, faqJsonLd, pageMeta, serviceJsonLd } from "@/lib/seo";

const title = "Shared Postcard Advertising & Community Projects | Last Stop Mail";
const description =
  "Affordable shared postcard advertising for local businesses in Edmonton, Calgary, and St. Albert. Community postcard marketing with industry exclusivity and digital offer pages.";

export const dynamic = "force-dynamic";
export const metadata: Metadata = pageMeta({ title, description, path: "/community-projects" });

export default async function CommunityProjectsPage() {
  const upcoming = await listUpcomingProjects();

  const benefits = [
    ["Shared Marketing Investment", "Reach local households while sharing the cost of printing and distribution with other participating businesses."],
    ["Industry Exclusivity", "Only one business per industry within each campaign, subject to category availability and agreed campaign terms."],
    ["Professional Advertisement Design", "We take care of designing your advertisement to professionally represent your business."],
    ["Targeted Neighbourhood Distribution", "Connect with households in selected communities where your business operates."],
    ["Printing & Delivery Included", "We coordinate the printing, preparation and distribution of the community postcards."],
    ["Physical & Digital Exposure", "Your business is featured on the physical postcard and our interactive online community platform."],
    ["Fair Digital Visibility", "Rotating digital advertisement placements give participating businesses a fair opportunity to be discovered by local residents."],
  ];

  return (
    <main>
      <TrackView type="service_view" label="/community-projects" audience="advertiser" />
      <JsonLd
        data={[
          serviceJsonLd({
            name: "Local business awareness projects",
            description,
            path: "/community-projects",
            serviceType: "Shared postcard advertising",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Community projects", path: "/community-projects" },
          ]),
          faqJsonLd(communityFaqItems),
        ]}
      />

      <section className="hero-wash shell px-4 pb-6 pt-10 text-center md:pb-8 md:pt-14">
        <p className="hero-line text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#255b39]">The Local Business Awareness Project</p>
        <h1 className="cp-hero-title font-serif text-[#202820]">
          <span className="hero-line">Local Businesses.</span>
          <span className="hero-line text-[#255b39]">Stronger Communities.</span>
        </h1>
        <p className="hero-copy mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#202820]/75 md:text-lg">
          Bringing local businesses together to reach nearby households, build awareness and grow within the communities they proudly serve.
        </p>
        <div className="hero-actions mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a href="/local" className="btn w-full sm:w-auto">
            Explore Local Businesses →
          </a>
          <TrackedLink href="/quote?service=Local%20business%20awareness%20project" event="quote_click" label="feature-business" className="btn-line w-full sm:w-auto">
            Have Your Business Featured →
          </TrackedLink>
        </div>
        <p className="mt-4 text-sm text-[#202820]/60">Proudly serving Edmonton & Calgary. Alberta focused.</p>
        <div className="mx-auto mt-8 max-w-[540px] px-1">
          <PostcardShowcase />
        </div>
      </section>

      <section className="shell px-4 pb-4 pt-8 text-center md:pt-10">
        <h2 className="mx-auto max-w-3xl font-serif text-3xl leading-tight text-[#202820] md:text-5xl">One Postcard. A Whole Community.</h2>
        <div className="mx-auto mt-4 max-w-2xl space-y-4 text-base leading-relaxed text-[#202820]/70">
          <p>We believe strong communities are built by the local businesses that serve them.</p>
          <p>
            Our Local Business Awareness Projects bring businesses together on a shared postcard delivered to households throughout their community. By sharing the investment, local businesses can gain meaningful exposure without having to cover the entire cost of a traditional direct mail campaign.
          </p>
          <p>It&apos;s about helping residents discover the businesses around them, encouraging people to support local and creating opportunities for businesses to grow together.</p>
        </div>
      </section>

      <section className="cp-benefits mt-12 md:mt-16">
        <div className="shell px-4 py-14 md:py-16">
          <h2 className="max-w-3xl font-serif text-3xl leading-tight text-white md:text-5xl">Big Local Exposure. Shared Investment.</h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2">
            {benefits.map(([title, body]) => (
              <li key={title} className="watch flex gap-3">
                <CheckIcon />
                <div>
                  <h3 className="text-base font-semibold text-white">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-white/75">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div id="how-it-works">
        <CommunityTimeline />
      </div>

      <BeyondMailbox />

      <div id="projects">
        <ProjectGallery />
      </div>

      <section className="shell px-4 py-16 md:py-20">
        <h2 className="font-serif text-3xl leading-tight text-[#202820] md:text-5xl">Find an Opportunity in Your Community.</h2>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#202820]/70">
          Community projects currently preparing to welcome participating businesses.
        </p>
        {upcoming.length === 0 ? (
          <div className="mt-8 rounded-[0.75rem] bg-[#e7eee4] px-6 py-8">
            <h3 className="font-serif text-2xl text-[#173d2b]">Interested in bringing your business closer to your community?</h3>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#202820]/80">
              Get in touch to learn about our upcoming projects in your area.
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
          <ul className="cp-opportunity mt-8">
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

      <CommunityFaq />

      <section className="shell px-4 pb-20">
        <div className="rounded-[1.5rem] bg-[#e7eee4] px-6 py-10 text-center md:px-10">
          <h2 className="font-serif text-3xl leading-tight text-[#173d2b] md:text-5xl">Let&apos;s Grow Locally, Together.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#202820]/75">
            Connect with your community, get your business discovered and be part of an upcoming Local Business Awareness Project.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <TrackedLink href="/quote?service=Local%20business%20awareness%20project" event="quote_click" label="final-availability" className="btn w-full sm:w-auto">
              Check Availability in Your City →
            </TrackedLink>
            <a href={`mailto:${site.inquiriesEmail}`} className="btn-line w-full sm:w-auto">
              Get in Touch
            </a>
          </div>
          <p className="mt-4 text-sm text-[#202820]/60">{site.inquiriesEmail}</p>
        </div>
      </section>
    </main>
  );
}

function CheckIcon() {
  return (
    <span className="mt-0.5 inline-flex h-6 w-6 flex-none items-center justify-center rounded-full bg-white/15 text-white" aria-hidden="true">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path d="M3 7.2 5.8 10 11 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
