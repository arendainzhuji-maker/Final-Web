import type { Metadata } from "next";
import Link from "next/link";
import { TrackedLink } from "@/components/TrackedLink";
import { listContent } from "@/lib/content";
import { deliveryOptionPhotos } from "@/lib/delivery-assets";
import { mediaPublicUrl } from "@/lib/media-url";
import { pageMeta } from "@/lib/seo";
import { directMailServices, quoteHref } from "@/lib/direct-mail-services";

export const dynamic = "force-dynamic";
export const metadata: Metadata = pageMeta({
  title: "Direct Mail Marketing & Fulfillment | Last Stop Mail",
  description: "Your last stop for direct mail. Campaign consulting, graphic design, commercial printing and distribution in Edmonton, Calgary and surrounding Alberta communities.",
  path: "/",
  image: "/images/print-product-spread.jpg",
});

const startingPoints = [
  { title: "I need to plan a campaign.", text: "Get guidance on audience, neighbourhoods, quantities and budget.", href: "/consulting" },
  { title: "I need something designed or printed.", text: "Start with professional design, or explore print formats and finishes.", href: "/design", secondary: "/printing" },
  { title: "I already have printed materials.", text: "Arrange distribution without paying for design or printing again.", href: "/delivery" },
  { title: "I want everything handled.", text: "From the first idea to the final delivery, work with one partner.", href: "/direct-mail" },
];

export default async function HomePage() {
  const [showcase, trust] = await Promise.all([listContent("showcase", true), listContent("trust", true)]);
  const images = Object.fromEntries(showcase.filter(item => item.imagePath && item.meta.slot).map(item => ["/" + item.meta.slot, mediaPublicUrl(item.imagePath!)]));
  const deliveryPhotos = deliveryOptionPhotos(showcase);
  const deliveryImage = deliveryPhotos.doorToDoor?.src || deliveryPhotos.neighbourhoodMail?.src || images["/delivery"];
  return (
    <main>
      <section aria-labelledby="home-title" className="shell px-4 pb-10 pt-9 md:pb-14 md:pt-16">
        <div className="grid items-center gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#255b39] sm:text-sm">Direct mail marketing &amp; fulfillment</p>
            <h1 id="home-title" className="mt-4 font-serif text-[clamp(2.8rem,5.7vw,5.1rem)] leading-[1.02] tracking-[-0.045em] text-[#202820]">Your last stop for <span className="text-[#255b39]">everything direct mail.</span></h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-[#202820]/80 md:text-xl">From strategy and design to printing and delivery, we make reaching your customers simple.</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <TrackedLink href="/quote" event="quote_click" label="hero" className="btn w-full justify-center sm:w-auto">Get a Quote <span aria-hidden="true">→</span></TrackedLink>
              <a href="#services" className="btn-line w-full justify-center sm:w-auto">Explore Services <span aria-hidden="true">↓</span></a>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-muted">Based in Edmonton. Serving Calgary, Edmonton and surrounding Alberta communities. Ask us about other postal routes.</p>
          </div>
          <figure className="overflow-hidden rounded-[1.75rem] border border-[#d3ddcf] bg-white shadow-card">
            <img src={images["/direct-mail"] || images["/printing"] || "/images/print-product-spread.jpg"} alt="Printed marketing materials including postcards, flyers and brochures" className="aspect-[5/4] w-full object-cover sm:aspect-[16/10] lg:aspect-[5/4]" fetchPriority="high" decoding="async"/>
            <figcaption className="grid grid-cols-2 gap-3 border-t border-[#ddd2bc] bg-[#f7f4ec] p-5 text-[#173d2b]"><span className="font-serif text-xl">One partner.</span><span className="text-right text-sm leading-snug">From strategy<br/>to doorstep.</span></figcaption>
          </figure>
        </div>
      </section>

      <section className="border-y border-[#ddd2bc] bg-[#e7eee4]" aria-label="Our approach">
        <div className="shell grid gap-4 px-4 py-5 sm:grid-cols-3 sm:gap-6">
          {[
            ["01","Flexible services","Choose one service or the full campaign."],
            ["02","Targeted reach","Plan around the communities you want to reach."],
            ["03","Coordinated fulfillment","One point of contact throughout the project."],
          ].map(([n,title,body])=><div key={n} className="flex items-start gap-3"><span className="mt-1 text-xs font-semibold text-[#255b39]">{n}</span><div><p className="font-serif text-xl text-[#173d2b]">{title}</p><p className="mt-1 text-sm text-[#202820]/75">{body}</p></div></div>)}
        </div>
      </section>

      <section id="services" aria-labelledby="services-title" className="shell scroll-mt-28 px-4 py-12 md:py-16">
        <div className="max-w-3xl"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">Our capabilities</p><h2 id="services-title" className="mt-3 font-serif text-4xl leading-tight text-[#202820] md:text-5xl">Everything you need. All in one place.</h2><p className="mt-3 max-w-2xl text-lg leading-relaxed text-[#202820]/75">Use our services individually or let us coordinate every step of your direct mail campaign.</p></div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {directMailServices.slice(0,4).map(service=>{
            const photo = service.href === "/delivery" ? deliveryImage : service.href === "/printing" ? images["/printing"] || service.image : service.href === "/design" ? images["/design"] || service.image : null;
            return <Link key={service.href} href={service.href} className="group flex min-h-[15rem] flex-col overflow-hidden rounded-[1.5rem] border border-[#d3ddcf] bg-[#f7f4ec] shadow-sm transition-shadow hover:shadow-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#255b39] sm:flex-row">
              {photo ? <div className="overflow-hidden sm:w-[38%]"><img src={photo} alt="" loading="lazy" decoding="async" className="aspect-[16/8] h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105 sm:aspect-auto"/></div> : null}
              <div className="flex flex-1 flex-col p-5 sm:p-6"><p className="text-xs font-semibold tracking-[0.16em] text-[#255b39]">{service.number} / SERVICE</p><h3 className="mt-3 font-serif text-2xl leading-tight text-[#173d2b] md:text-3xl">{service.label}</h3><p className="mt-3 text-base leading-relaxed text-[#202820]/75">{service.description}</p><span className="mt-auto inline-flex min-h-11 items-center gap-2 pt-3 text-sm font-semibold text-[#255b39]">Explore service <span aria-hidden="true">→</span></span></div>
            </Link>
          })}
          <Link href="/direct-mail" className="group relative isolate flex min-h-[17rem] flex-col justify-end overflow-hidden rounded-[1.5rem] bg-[#173d2b] p-6 text-white sm:col-span-2 md:min-h-[19rem] md:p-9">
            <img src={images["/direct-mail"] || "/images/print-product-spread.jpg"} alt="" loading="lazy" decoding="async" className="absolute inset-0 -z-20 h-full w-full object-cover object-center motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"/>
            <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#102b1e] via-[#102b1e]/90 to-[#102b1e]/45"/>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/85">05 / The complete solution</p><h3 className="mt-3 max-w-3xl font-serif text-3xl leading-tight sm:text-4xl lg:text-5xl">Full-Service Direct Mail Campaigns</h3><p className="mt-3 max-w-xl text-base leading-relaxed text-white/90 md:text-lg">From planning and artwork to production, distribution and available campaign reporting. We coordinate the work so you don't have to.</p><span className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold">Explore managed campaigns →</span>
          </Link>
        </div>
      </section>

      <section className="border-y border-[#ddd2bc] bg-[#f4f1ea]" aria-labelledby="start-title">
        <div className="shell grid gap-8 px-4 py-12 md:grid-cols-[0.8fr_1.2fr] md:gap-12 md:py-16">
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">Start wherever you are</p><h2 id="start-title" className="mt-3 font-serif text-4xl leading-tight text-[#202820] md:text-5xl">How can we help you?</h2><p className="mt-4 max-w-md text-lg leading-relaxed text-[#202820]/75">New to direct mail? Already have artwork or materials? You don't need to know every detail before getting started.</p><TrackedLink href={quoteHref("Not sure yet")} event="quote_click" label="not-sure" className="btn mt-6">Let's talk about your project →</TrackedLink></div>
          <div className="divide-y divide-[#d3ddcf] overflow-hidden rounded-[1.5rem] border border-[#d3ddcf] bg-white">
            {startingPoints.map(point=><div key={point.href} className="p-5 sm:p-6"><Link href={point.href} className="group flex items-center justify-between gap-4"><div><h3 className="font-serif text-2xl leading-tight text-[#173d2b]">{point.title}</h3><p className="mt-2 text-base text-muted">{point.text}</p></div><span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d3ddcf] text-[#255b39] group-hover:bg-[#e7eee4]">→</span></Link>{point.secondary ? <Link href={point.secondary} className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-[#255b39] underline underline-offset-4">Explore printing separately</Link>:null}</div>)}
          </div>
        </div>
      </section>

      <section className="shell px-4 py-12 md:py-16" aria-labelledby="process-title">
        <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">A straightforward process</p><h2 id="process-title" className="mt-3 font-serif text-4xl leading-tight text-[#202820] md:text-5xl">From your idea to their doorstep.</h2></div><Link href="/direct-mail" className="btn-line">Explore our process →</Link></div>
        <ol className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["01","Plan","Tell us your goals, target area, budget and timing."],
            ["02","Create","We help prepare the design and print-ready materials."],
            ["03","Produce","Confirm quantities, specifications and production."],
            ["04","Deliver","Coordinate distribution and available campaign records."],
          ].map(([n,title,body])=><li key={n} className="rounded-[1.25rem] border border-[#d3ddcf] bg-white p-5"><p className="text-sm font-semibold text-[#255b39]">{n}</p><h3 className="mt-2 font-serif text-2xl text-[#173d2b]">{title}</h3><p className="mt-2 text-base leading-relaxed text-muted">{body}</p></li>)}
        </ol>
      </section>

      {trust.length > 0 ? <section className="shell px-4 pb-12 md:pb-16"><h2 className="font-serif text-3xl text-[#202820] md:text-4xl">From campaigns we have run.</h2><div className="mt-6 grid gap-4 md:grid-cols-3">{trust.map(item=><article key={item.id} className="rounded-[1.5rem] border border-[#d3ddcf] bg-[#e7eee4] p-6">{item.imagePath ? <img src={mediaPublicUrl(item.imagePath)} alt={item.title} className="mb-4 h-16 w-auto object-contain" loading="lazy"/>:null}<h3 className="font-serif text-2xl">{item.title}</h3>{item.body?<p className="mt-3 text-base leading-relaxed text-[#202820]/75">{item.body}</p>:null}{item.subtitle?<p className="mt-3 text-sm text-[#255b39]">{item.subtitle}</p>:null}</article>)}</div></section>:null}

      <section className="border-y border-[#ddd2bc] bg-[#f7f4ec]" aria-labelledby="community-title">
        <div className="shell grid items-center gap-8 px-4 py-10 md:grid-cols-2 md:gap-12 md:py-14">
          <figure className="overflow-hidden rounded-[1.5rem] border border-[#d3ddcf] bg-white"><img src="/images/community-postcard-print-run.webp" width={2048} height={1920} alt="Last Stop Mail community postcards bundled for distribution" loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover object-[center_83%]"/><figcaption className="px-5 py-3 text-sm text-muted">A real Last Stop Mail community print run.</figcaption></figure>
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">Our community initiatives</p><h2 id="community-title" className="mt-3 font-serif text-4xl leading-tight text-[#202820] md:text-5xl">Good things grow locally.</h2><p className="mt-4 text-lg leading-relaxed text-[#202820]/75">Our signature shared postcard projects introduce neighbours to the local businesses that serve them. Discover the community editions, explore offers, or learn how your business can take part.</p><div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap"><Link href="/community-projects" className="btn">Explore Community Projects →</Link><Link href="/local" className="btn-line">Local Offers</Link></div></div>
        </div>
      </section>

      <section className="shell px-4 py-12 md:py-16">
        <div className="grid items-center gap-6 rounded-[1.75rem] bg-[#173d2b] p-7 text-white md:grid-cols-[1.3fr_0.7fr] md:p-10">
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">Let's get started</p><h2 className="mt-3 font-serif text-3xl leading-tight md:text-5xl">Whatever your direct mail needs, start here.</h2><p className="mt-4 max-w-xl text-lg leading-relaxed text-white/85">Tell us a little about your project. We'll help you choose the right next step and confirm the scope, pricing and timing.</p></div>
          <div className="flex flex-col gap-3 md:items-end"><TrackedLink href="/quote" event="quote_click" label="home-final" className="inline-flex min-h-12 items-center justify-center rounded-full bg-white px-6 py-3 font-semibold text-[#173d2b] hover:bg-[#e7eee4]">Get a Quote →</TrackedLink><Link href="/about" className="inline-flex min-h-11 items-center justify-center text-sm font-semibold text-white underline underline-offset-4">About Last Stop Mail</Link></div>
        </div>
      </section>
    </main>
  );
}
