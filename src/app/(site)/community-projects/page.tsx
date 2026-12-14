import type { Metadata } from "next";
import Link from "next/link";
import { CommunityFaq } from "@/components/community/CommunityFaq";
import { ProjectGallery } from "@/components/community/ProjectGallery";
import { JsonLd } from "@/components/JsonLd";
import { TrackView } from "@/components/TrackView";
import { TrackedLink } from "@/components/TrackedLink";
import { communityFaqItems } from "@/lib/community-faq";
import { site } from "@/lib/config";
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
  const [upcoming, featured] = await Promise.all([listUpcomingProjects(), getFeaturedPublic()]);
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

      <section aria-labelledby="project-headline" className="shell px-4 pb-7 pt-7 md:pb-10 md:pt-12">
        <div className="grid items-center gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#255b39]">Local Business Awareness Projects</p>
            <h1 id="project-headline" className="mt-3 max-w-2xl font-serif text-[2.4rem] leading-[1.08] tracking-[-0.025em] text-[#202820] sm:text-5xl lg:text-[3.55rem]">Reach local households.<br className="hidden sm:block" /><span className="text-[#255b39]"> Share the cost.</span></h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#202820]/80 md:text-lg">We bring local businesses together on one shared postcard, delivered to nearby homes. Each business gets its own ad and an online offers listing, with design, printing and delivery included.</p>
            <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-[#255b39]"><span className="shrink-0"><ProjectIcon name="shield" /></span>One business per industry, subject to availability.</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href="/local" className="btn w-full justify-center sm:w-auto">Explore Local Offers <span aria-hidden="true">→</span></Link>
              <TrackedLink href={quoteHref} event="quote_click" label="feature-business" className="btn-line w-full justify-center sm:w-auto">Have Your Business Featured</TrackedLink>
            </div>
            <a href="#projects" className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#255b39] underline decoration-[#255b39]/30 underline-offset-4">See Upcoming Projects <span aria-hidden="true">↓</span></a>
          </div>
          <figure className="overflow-hidden rounded-[1.5rem] border border-[#d8d9ce] bg-[#f7f4ec] shadow-card">
            <img src="/images/community-postcard-print-run.webp" width={2048} height={1920} alt="Actual Last Stop Mail shared community postcards bundled and ready for distribution" className="aspect-[16/9] w-full object-cover object-[center_83%] sm:aspect-[16/10]" decoding="async" fetchPriority="high" />
            <figcaption className="flex items-center justify-between gap-3 border-t border-[#ddd2bc] px-4 py-3 sm:px-5">
              <div><p className="text-[0.65rem] font-semibold uppercase tracking-[0.15em] text-[#255b39]">Behind the postcard</p><p className="mt-0.5 font-serif text-base leading-tight text-[#173d2b] sm:text-lg">Real businesses. Real print runs.</p></div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#d3ddcf] bg-white text-[#255b39]"><ProjectIcon name="print" /></span>
            </figcaption>
          </figure>
        </div>
        <div aria-label="How the project works" className="mt-6 rounded-[1.25rem] border border-[#d3ddcf] bg-[#f7f4ec] px-4 py-4 sm:px-6 lg:mt-8">
          <p className="mb-3 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-[#255b39]">From local business to local doorstep</p>
          <ol className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-4">
            {[
              ["01","Choose a community"],
              ["02","Approve your ad"],
              ["03","We print and deliver"],
              ["04","Residents find you online"],
            ].map(([number, heading]) => (
              <li key={number} className="flex min-w-0 items-center gap-2.5"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#c8d6c5] bg-white text-xs font-semibold text-[#255b39]">{number}</span><span className="text-sm font-medium leading-snug text-[#173d2b]">{heading}</span></li>
            ))}
          </ol>
        </div>
      </section>

      <section id="projects" className="shell scroll-mt-28 px-4 pb-10 pt-3 md:pb-14 md:pt-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">For local businesses</p>
            <h2 className="font-serif text-3xl leading-tight text-[#202820] md:text-4xl">Upcoming community projects.</h2>
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-[#202820]/75">Choose your service area and check whether your industry is available.</p></div>
          {upcoming.length > 0 ? <span className="rounded-full border border-[#b8cbb6] bg-[#e7eee4] px-4 py-2 text-sm font-semibold text-[#173d2b]">{upcoming.length} upcoming {upcoming.length === 1 ? "project" : "projects"}</span> : null}
        </div>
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
          <ul className="mt-7 grid gap-5 md:grid-cols-2">
            {upcoming.map((project) => {
              const city = project.city || project.neighbourhood || project.name;
              const communityLine = project.communities.trim() || "To be announced";
              const window = formatMonthRange(project.startsOn, project.endsOn);
              const availability = project.industries.trim() || "Accepting businesses";
              const projectHref = quoteHref + "&city=" + encodeURIComponent(city);

              return (
                <li key={project.id} className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-[#c8d6c5] bg-white shadow-sm transition-shadow hover:shadow-card">
                  <div className="relative isolate overflow-hidden bg-[#173d2b] px-6 py-6 text-white sm:px-7">
                    <svg aria-hidden="true" className="pointer-events-none absolute -right-5 -top-6 -z-10 h-44 w-44 text-white/10" viewBox="0 0 160 160" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="80" cy="80" r="70"/><circle cx="80" cy="80" r="49"/><circle cx="80" cy="80" r="28"/><path d="M0 80h160M80 0v160M24 24l112 112M136 24 24 136"/></svg>
                    <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold"><span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-[#d1e9bf]"/>{availability}</div>
                    <h3 className="mt-4 font-serif text-3xl leading-tight sm:text-4xl">{city}</h3>
                    <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-white/90"><span className="mt-0.5 shrink-0"><ProjectIcon name="pin" /></span>{communityLine}</p>
                  </div>
                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-xl bg-[#f4f6f0] p-4">
                        <span className="text-[#255b39]"><ProjectIcon name="calendar" /></span>
                        <p className="mt-2 text-xs font-medium text-[#202820]/70">Estimated delivery</p>
                        <p className="mt-1 text-base font-semibold text-[#202820]">{window || "To be announced"}</p>
                      </div>
                      <div className="rounded-xl bg-[#f4f6f0] p-4">
                        <span className="text-[#255b39]"><ProjectIcon name="home" /></span>
                        <p className="mt-2 text-xs font-medium text-[#202820]/70">Planned household reach</p>
                        <p className="mt-1 text-base font-semibold text-[#202820]">{project.distributionQty || "To be confirmed"}</p>
                      </div>
                    </div>
                    <p className="mt-5 flex items-start gap-2 text-sm leading-relaxed text-[#202820]/75"><span className="mt-0.5 shrink-0 text-[#255b39]"><ProjectIcon name="shield" /></span>One business per industry. Ask us if your category is available.</p>
                    <div className="mt-auto pt-5">
                      <TrackedLink href={projectHref} event="quote_click" label={`availability-${project.slug}`} className="btn w-full justify-center gap-2">Check Availability <span aria-hidden="true">→</span></TrackedLink>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

      </section>

      <section className="shell px-4 pb-10 md:pb-14" aria-labelledby="included-title">
        <div className="rounded-[1.75rem] border border-[#d3ddcf] bg-[#e7eee4] p-6 sm:p-8 md:p-10">
          <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">Included with participation</p><h2 id="included-title" className="mt-2 font-serif text-3xl leading-tight text-[#173d2b] md:text-4xl">What’s included.</h2><p className="mt-2 text-sm leading-relaxed text-[#202820]/75">Your share covers the essentials of the campaign.</p></div>
          <ul className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["design","Professional ad design","A design made for your business."],
              ["print","Printing included","Your ad on the shared community postcard."],
              ["pin","Targeted delivery","Reach the selected neighbourhoods."],
              ["phone","Online offers page","A place to revisit your business and offers."],
              ["qr","Scannable QR code","Connect residents to the digital edition."],
              ["shield","Industry exclusivity","One business per industry, subject to availability."],
            ].map(([icon, heading, body]) => <li key={heading} className="flex gap-3 rounded-xl bg-white/70 p-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#255b39]"><ProjectIcon name={icon} /></span><div><h3 className="text-sm font-semibold text-[#173d2b]">{heading}</h3><p className="mt-1 text-sm leading-relaxed text-[#202820]/75">{body}</p></div></li>)}
          </ul>
        </div>
      </section>

      <section id="how-it-works" className="border-y border-[#ddd2bc] bg-[#f7f4ec]">
        <div className="shell grid items-center gap-8 px-4 py-10 md:grid-cols-2 md:gap-12 md:py-14">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">From print to online</p>
            <h2 className="mt-2 font-serif text-3xl leading-tight text-[#202820] md:text-4xl">A postcard worth keeping. An offer worth revisiting.</h2>
            <p className="mt-3 max-w-lg text-base leading-relaxed text-[#202820]/75">Residents discover nearby businesses on the printed postcard, then scan its QR code to revisit offers and find businesses online, even after the postcard is put away.</p>
            <Link href="/local" className="btn-line mt-5 inline-flex">Explore Local Offers →</Link>
          </div>
          <figure className="overflow-hidden rounded-[1.25rem] border border-[#ddd2bc] bg-white p-3">
            <img src={artworkUrl || "/images/printing/postcards.jpg"} alt={artworkUrl ? "Published Last Stop Mail community postcard artwork" : "Example printed postcards"} loading="lazy" decoding="async" className="aspect-[11/6] w-full rounded-lg object-contain" />
            <figcaption className="px-2 pb-1 pt-3 text-sm text-[#202820]/75">{artworkUrl ? "A published community edition" : "Postcard format example"}</figcaption>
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
            <TrackedLink href={quoteHref} event="quote_click" label="final-availability" className="btn w-full bg-white text-[#255b39] hover:bg-[#e7eee4] sm:w-auto">Have Your Business Featured →</TrackedLink>
            <Link href="/local" className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/60 px-5 text-sm font-semibold text-white hover:bg-white/10">Explore Local Offers</Link>
            <a href={`mailto:${site.inquiriesEmail}`} className="inline-flex min-h-11 items-center px-4 font-semibold text-white underline underline-offset-4">Get in Touch</a>
          </div>
        </div>
      </section>
    </main>
  );
}

function ProjectIcon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    cost: <><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 9h18M16 14h2"/></>,
    shield: <><path d="M12 3 4 6v6c0 5 4 8 8 10 4-2 8-5 8-10V6l-8-3Z"/><path d="m9 12 2 2 4-4"/></>,
    phone: <><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></>,
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/></>,
    home: <><path d="m3 10 9-7 9 7v11H3zM9 21v-7h6v7"/></>,
    design: <><path d="m14 4 6 6-9 9-7 1 1-7 9-9Zm-2 2 6 6M5 13l6 6"/></>,
    print: <><path d="M6 8V3h12v5M6 17H3v-8h18v8h-3"/><rect x="6" y="14" width="12" height="7" rx="1"/><path d="M17 11h1"/></>,
    qr: <><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h4v4h-7v-3m7-4v1"/></>,
  };
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name] || paths.shield}</svg>;
}
