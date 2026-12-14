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

const title = "Local Business Awareness & Community Projects | Last Stop Mail";
const description = "Discover local businesses, neighbourhood offers and community postcard projects in Edmonton, Calgary and St. Albert. Support the businesses that make your community special.";
const quoteHref = "/quote?service=Local%20business%20awareness%20project";

export const dynamic = "force-dynamic";
export const metadata: Metadata = pageMeta({ title, description, path: "/community-projects" });

export default async function CommunityProjectsPage() {
  const [upcoming, featured] = await Promise.all([listUpcomingProjects(), getFeaturedPublic()]);
  const artwork = featured?.campaign.frontArtPath || featured?.campaign.coverPath;
  const artworkUrl = artwork ? mediaPublicUrl(artwork) : null;

  return (
    <main>
      <TrackView type="service_view" label="/community-projects" audience="resident" />
      <JsonLd data={[
        serviceJsonLd({ name: "Local business awareness projects", description, path: "/community-projects", serviceType: "Shared postcard advertising" }),
        breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Community projects", path: "/community-projects" }]),
        faqJsonLd(communityFaqItems),
      ]} />

      <section aria-labelledby="project-headline" className="shell px-4 pb-7 pt-7 md:pb-10 md:pt-12">
        <div className="grid items-center gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#255b39]">Local Business Awareness Projects</p>
            <h1 id="project-headline" className="mt-3 max-w-2xl font-serif text-[2.4rem] leading-[1.08] tracking-[-0.025em] text-[#202820] sm:text-5xl lg:text-[3.55rem]">Discover local.<br className="hidden sm:block" /><span className="text-[#255b39]"> Support your community.</span></h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#202820]/80 md:text-lg">There are so many amazing local businesses right here in our communities. Through our shared neighbourhood postcards and online offers page, we help you discover the people, services and offers close to home.</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href="/local" className="btn w-full justify-center sm:w-auto">Explore Local Offers <span aria-hidden="true">→</span></Link>
              <a href="#for-businesses" className="btn-line w-full justify-center sm:w-auto">Have Your Business Featured</a>
            </div>
            <a href="#projects" className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#255b39] underline decoration-[#255b39]/30 underline-offset-4">See Upcoming Projects <span aria-hidden="true">↓</span></a>
          </div>
          <figure className="overflow-hidden rounded-[1.5rem] border border-[#d8d9ce] bg-[#f7f4ec] shadow-card">
            <img src="/images/community-postcard-print-run.webp" width={2048} height={1920} alt="Actual Last Stop Mail shared community postcards bundled and ready for distribution" className="aspect-[16/9] w-full object-cover object-[center_83%] sm:aspect-[16/10]" decoding="async" fetchPriority="high" />
            <figcaption className="flex items-center justify-between gap-3 border-t border-[#ddd2bc] px-4 py-3 sm:px-5">
              <div><p className="text-[0.65rem] font-semibold uppercase tracking-[0.15em] text-[#255b39]">Behind the postcard</p><p className="mt-0.5 font-serif text-base leading-tight text-[#173d2b] sm:text-lg">Connecting businesses and neighbours.</p></div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#d3ddcf] bg-white text-[#255b39]"><ProjectIcon name="print" /></span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="border-y border-[#ddd2bc] bg-[#f7f4ec]" aria-labelledby="community-purpose">
        <div className="shell grid items-center gap-7 px-4 py-9 md:grid-cols-[0.95fr_1.05fr] md:gap-12 md:py-12">
          <figure className="order-2 overflow-hidden rounded-[1.5rem] border border-[#ddd2bc] bg-white p-3 md:order-1">
            <img src={artworkUrl || "/images/printing/postcards.jpg"} alt={artworkUrl ? "A published Last Stop Mail community postcard featuring local businesses" : "Example printed postcards"} loading="lazy" decoding="async" className="aspect-[11/6] w-full rounded-lg object-contain" />
            <figcaption className="px-2 pb-1 pt-3 text-sm text-[#202820]/75">{artworkUrl ? "A published Last Stop Mail community edition" : "Our postcard format"}</figcaption>
          </figure>
          <div className="order-1 md:order-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">Why we do it</p>
            <h2 id="community-purpose" className="mt-2 font-serif text-3xl leading-tight text-[#202820] md:text-4xl">Good things grow locally.</h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-[#202820]/80">Our projects bring a group of local businesses together on a shared postcard delivered to households in selected neighbourhoods. It&apos;s a simple way to introduce neighbours to businesses they may not have discovered yet, and make supporting local a little easier.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="flex gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e7eee4] text-[#255b39]"><ProjectIcon name="home" /></span><div><h3 className="text-sm font-semibold text-[#173d2b]">Discover close to home</h3><p className="mt-1 text-sm leading-relaxed text-[#202820]/75">Meet businesses serving your neighbourhood.</p></div></div>
              <div className="flex gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e7eee4] text-[#255b39]"><ProjectIcon name="phone" /></span><div><h3 className="text-sm font-semibold text-[#173d2b]">Find offers anytime</h3><p className="mt-1 text-sm leading-relaxed text-[#202820]/75">Scan the postcard QR code or browse online.</p></div></div>
            </div>
            <Link href="/local" className="btn mt-6 inline-flex">Explore Local Offers →</Link>
          </div>
        </div>
      </section>

      <section id="projects" className="shell scroll-mt-28 px-4 py-10 md:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">Coming to a neighbourhood near you</p>
            <h2 className="font-serif text-3xl leading-tight text-[#202820] md:text-4xl">Our upcoming community projects.</h2>
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-[#202820]/75">See the communities we’re preparing to connect with local businesses next.</p></div>
          {upcoming.length > 0 ? <span className="rounded-full border border-[#b8cbb6] bg-[#e7eee4] px-4 py-2 text-sm font-semibold text-[#173d2b]">{upcoming.length} upcoming {upcoming.length === 1 ? "project" : "projects"}</span> : null}
        </div>
        {upcoming.length === 0 ? (
          <div className="mt-5 rounded-[1rem] bg-[#e7eee4] px-6 py-6">
            <h3 className="font-serif text-2xl text-[#173d2b]">More communities to come.</h3>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#202820]/80">
              Explore the businesses and offers already featured while we prepare future editions.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/local" className="btn">Explore Local Offers</Link>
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
              const projectHref = quoteHref + "&city=" + encodeURIComponent(city);

              return (
                <li key={project.id} className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-[#c8d6c5] bg-white shadow-sm transition-shadow hover:shadow-card">
                  <div className="relative isolate overflow-hidden bg-[#173d2b] px-6 py-6 text-white sm:px-7">
                    <svg aria-hidden="true" className="pointer-events-none absolute -right-5 -top-6 -z-10 h-44 w-44 text-white/10" viewBox="0 0 160 160" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="80" cy="80" r="70"/><circle cx="80" cy="80" r="49"/><circle cx="80" cy="80" r="28"/><path d="M0 80h160M80 0v160M24 24l112 112M136 24 24 136"/></svg>
                    <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold"><span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-[#d1e9bf]"/>Upcoming edition</div>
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
                    <p className="mt-5 text-sm leading-relaxed text-[#202820]/75">A new collection of local businesses and offers for residents in these communities.</p>
                    <div className="mt-auto pt-5">
                      <TrackedLink href={projectHref} event="quote_click" label={`availability-${project.slug}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#255b39] underline decoration-[#255b39]/30 underline-offset-4">Local business? Ask about this edition <span aria-hidden="true">→</span></TrackedLink>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

      </section>

      <section className="shell border-t border-[#ddd2bc] px-4 py-9 md:py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><h2 className="font-serif text-3xl text-[#202820]">Explore past community editions.</h2><p className="mt-2 text-sm text-[#202820]/75">Revisit published postcards and discover the businesses featured in them.</p></div>
          <Link href="/editions" className="btn-line">View Published Editions →</Link>
        </div>
        <details className="mt-5 rounded-[1rem] border border-[#ddd2bc]">
          <summary className="min-h-12 cursor-pointer px-5 py-4 font-semibold text-[#255b39]">See planned communities</summary>
          <ProjectGallery heading={false} />
        </details>
      </section>

      <section id="for-businesses" className="shell scroll-mt-28 px-4 pb-10 pt-2 md:pb-14">
        <div className="rounded-[1.5rem] border border-[#c8d6c5] bg-[#e7eee4] p-6 sm:p-8 md:p-10">
          <div className="grid items-center gap-6 md:grid-cols-[1.3fr_0.7fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">For our local businesses</p>
              <h2 className="mt-2 font-serif text-3xl leading-tight text-[#173d2b] md:text-4xl">Be part of your community&apos;s next edition.</h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#202820]/75">If you run a local business, we&apos;d love to hear from you. Participating businesses share the campaign cost, with ad design, printing, neighbourhood delivery and an online offers listing included. One business per industry, subject to availability.</p>
            </div>
            <div className="flex flex-col gap-3 md:items-end">
              <TrackedLink href={quoteHref} event="quote_click" label="feature-business" className="btn-line w-full justify-center md:w-auto">Have Your Business Featured →</TrackedLink>
              <a href={`mailto:${site.inquiriesEmail}`} className="inline-flex min-h-11 items-center justify-center text-sm font-semibold text-[#255b39] underline underline-offset-4">Get in Touch</a>
            </div>
          </div>
          <details className="mt-6 border-t border-[#c8d6c5] pt-4">
            <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-[#173d2b]">Questions about participating?</summary>
            <CommunityFaq />
          </details>
        </div>
      </section>

      <section className="bg-[#173d2b] text-white">
        <div className="shell px-4 py-10 text-center md:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">Shop local. Discover more.</p>
          <h2 className="mt-2 font-serif text-3xl leading-tight md:text-4xl">Your next local favourite could be just around the corner.</h2>
          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-white/85">Explore the businesses and offers featured in our community editions.</p>
          <Link href="/local" className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#173d2b] hover:bg-[#e7eee4]">Explore Local Offers →</Link>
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
