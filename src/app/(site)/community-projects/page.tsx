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
import { listContent } from "@/lib/content";
import { listPublicCampaigns, listUpcomingProjects } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { editionPortfolioProjects, sortPortfolioProjects, studioPortfolioProjects } from "@/lib/portfolio-projects";
import { breadcrumbJsonLd, faqJsonLd, pageMeta, serviceJsonLd } from "@/lib/seo";

const title = "Shared Postcard Advertising & Community Projects | Last Stop Mail";
const description =
  "Affordable shared postcard advertising for local businesses in Edmonton, Calgary, and St. Albert. Community postcard marketing with industry exclusivity and digital offer pages.";

export const dynamic = "force-dynamic";
export const metadata: Metadata = pageMeta({ title, description, path: "/community-projects" });

export default async function CommunityProjectsPage() {
  const upcoming = (await listUpcomingProjects());
  const prices = (await listContent("price", true)).filter((item) => item.meta.service === "community");
  const studioItems = (await listContent("project", true));
  const studioProjects = studioPortfolioProjects(studioItems);
  const linkedSlugs = new Set(
    studioItems
      .flatMap((item) => [item.meta.editionSlug || "", ...(item.meta.editionLink || "").split("/").filter(Boolean).slice(-1)])
      .filter(Boolean),
  );
  const gallery = sortPortfolioProjects([
    ...studioProjects,
    ...editionPortfolioProjects((await listPublicCampaigns()), linkedSlugs),
  ]);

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
          <TrackedLink href="/quote?service=Local%20business%20awareness%20project" event="quote_click" label="feature-business" className="btn w-full sm:w-auto">
            Have Your Business Featured →
          </TrackedLink>
          <a href="/local" className="btn-line w-full sm:w-auto">
            Explore Local Businesses →
          </a>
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
        <ProjectGallery projects={gallery} />
      </div>

      <section className="shell px-4 py-16 md:py-20">
        <h2 className="font-serif text-3xl leading-tight text-[#202820] md:text-5xl">Find an Opportunity in Your Community.</h2>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#202820]/70">
          Community projects currently preparing to welcome participating businesses.
        </p>
        {upcoming.length === 0 ? (
          <div className="mt-8 rounded-[1.5rem] bg-[#e7eee4] px-6 py-8">
            <h3 className="font-serif text-2xl text-[#173d2b]">Interested in bringing your business closer to your community?</h3>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#202820]/80">
              Get in touch to learn about our upcoming projects in your area.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <TrackedLink href="/quote?service=Local%20business%20awareness%20project" event="quote_click" label="future-interest" className="btn">
                Check Availability in Your City →
              </TrackedLink>
              <a href={`mailto:${site.inquiriesEmail}`} className="btn-line">
                Get in Touch
              </a>
            </div>
          </div>
        ) : (
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {upcoming.map((project) => (
              <li key={project.id} className="watch rounded-[1.5rem] border border-[#d7e4db] bg-white p-6">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#255b39]">
                  {[project.city || project.neighbourhood, project.status === "draft" ? "Preparing" : "Open"].filter(Boolean).join(" · ")}
                </p>
                <h3 className="mt-2 font-serif text-2xl text-[#202820]">{project.name}</h3>
                <p className="mt-1 text-sm text-[#202820]/70">{project.neighbourhood}</p>
                {project.summary ? <p className="mt-3 text-sm leading-relaxed text-[#202820]/80">{project.summary}</p> : null}
                <dl className="mt-4 space-y-1 text-sm text-[#202820]">
                  {project.distributionQty ? (
                    <div>
                      <dt className="inline font-semibold">Planned household coverage: </dt>
                      <dd className="inline">{project.distributionQty}</dd>
                    </div>
                  ) : null}
                  {project.startsOn ? (
                    <div>
                      <dt className="inline font-semibold">Campaign date: </dt>
                      <dd className="inline">
                        {formatDate(project.startsOn)}
                        {project.endsOn ? ` – ${formatDate(project.endsOn)}` : ""}
                      </dd>
                    </div>
                  ) : null}
                  {project.industries ? (
                    <div>
                      <dt className="inline font-semibold">Available industries: </dt>
                      <dd className="inline">{project.industries}</dd>
                    </div>
                  ) : null}
                  {project.participationFee ? (
                    <div>
                      <dt className="inline font-semibold">Participation: </dt>
                      <dd className="inline">{project.participationFee}</dd>
                    </div>
                  ) : null}
                </dl>
                {prices.length > 0 ? (
                  <ul className="mt-3 space-y-1 text-sm text-[#202820]/75">
                    {prices.slice(0, 3).map((price) => (
                      <li key={price.id}>
                        {price.title}
                        {price.meta.inclusions ? ` — ${price.meta.inclusions}` : ""}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <TrackedLink
                  href="/quote?service=Local%20business%20awareness%20project"
                  event="quote_click"
                  label={`availability-${project.slug}`}
                  className="btn mt-5"
                >
                  {project.status === "draft" ? "Check Availability →" : "Have Your Business Featured →"}
                </TrackedLink>
              </li>
            ))}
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
