import type { Metadata } from "next";
import Link from "next/link";
import { Crumbs, FaqList } from "@/components/marketing";
import { DesignArtworkShowcase } from "@/components/printing/DesignArtworkShowcase";
import { JsonLd } from "@/components/JsonLd";
import { QuoteForm } from "@/components/QuoteForm";
import { TrackView } from "@/components/TrackView";
import { TrackedLink } from "@/components/TrackedLink";
import { listContent } from "@/lib/content";
import { designAdMap } from "@/lib/printing-products";
import { breadcrumbJsonLd, faqJsonLd, pageMeta, serviceJsonLd } from "@/lib/seo";

const description = "Professional print-ready design for postcards, flyers, door hangers, brochures and promotional mailers. Design-only projects or combined design and printing in Edmonton and Calgary.";
export const dynamic = "force-dynamic";
export const metadata: Metadata = pageMeta({title:"Design Services | Last Stop Mail",description,path:"/design",image:"/images/service-design.webp"});

const formats = [
  {name:"Postcards",body:"A clear message designed for a lasting impression in the mailbox.",image:"/images/printing/postcards.jpg"},
  {name:"Flyers",body:"Communicate your services, promotions or events at a glance.",image:"/images/printing/flyers.jpg"},
  {name:"Door hangers",body:"Purpose-built artwork for a distinctive doorstep format.",image:"/images/printing/door-hangers.jpg"},
  {name:"Brochures",body:"Give your business more room to tell its story.",image:"/images/printing/brochures.jpg"},
  {name:"Business cards",body:"A memorable introduction, consistent with your brand.",image:"/images/printing/business-cards.jpg"},
  {name:"Promotional mailers",body:"Custom layouts for your campaign, offer and intended audience.",image:"/images/printing/custom-printing.jpg"},
];
const steps = [
  ["01","Share your brief.","Tell us about your business, audience, offer, preferred format and existing brand assets."],
  ["02","Refine the design.","Review the artwork and request revisions within the agreed project scope before approval."],
  ["03","Ready for print.","Receive the agreed print-ready files, or let us coordinate printing and distribution for you."],
];
const faqs = [
  {q:"Can I hire you for design only?",a:"Yes. Design can be quoted separately. You can also combine it with printing or a complete direct mail campaign."},
  {q:"What if I already have artwork?",a:"Share your existing files. We can discuss adjustments, print preparation or whether the artwork is ready for production."},
  {q:"What should I provide?",a:"Your logo, approved photographs, brand guidelines if available, offer and any required contact details. We can work through the design brief with you."},
  {q:"Are revisions included?",a:"We confirm revision scope, deliverables, pricing and timing before the work begins. You approve the artwork before final preparation."},
  {q:"Can you print and deliver my design?",a:"Yes. Ask us to coordinate printing and eligible delivery options as part of the same project."},
];

export default async function DesignPage(){
  const pieces = designAdMap(await listContent("showcase",true));
  return <main className="shell px-4 py-10 md:py-14">
    <TrackView type="service_view" label="/design" audience="advertiser"/>
    <JsonLd data={[serviceJsonLd({name:"Design Services",description,path:"/design"}),breadcrumbJsonLd([{name:"Home",path:"/"},{name:"Design Services",path:"/design"}]),faqJsonLd(faqs)]}/>
    <Crumbs items={[{name:"Home",href:"/"},{name:"Design Services"}]}/>
    <section className="mt-7 grid items-center gap-8 lg:grid-cols-[1.04fr_0.96fr] lg:gap-12">
      <div>
        <p className="hero-line text-xs font-semibold uppercase tracking-[0.18em] text-[#255b39] sm:text-sm">Design Services · Built for print</p>
        <h1 className="hero-line mt-4 font-serif text-[clamp(2.8rem,5.8vw,4.8rem)] leading-[1.03] tracking-[-0.035em] text-[#202820]">Good design.<br/><span className="text-[#255b39]">A lasting impression.</span></h1>
        <p className="hero-copy mt-5 max-w-xl text-lg leading-relaxed text-[#202820]/80 md:text-xl">Make your message clear, memorable and ready for the real world. We design professional marketing materials around your business, your audience and the way your message will be delivered.</p>
        <div className="hero-actions mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap"><TrackedLink href="#quote" event="quote_click" label="design-hero" className="btn w-full justify-center sm:w-auto">Start Your Design →</TrackedLink><a href="#formats" className="btn-line w-full justify-center sm:w-auto">Explore Design Services</a></div>
      </div>
      <div className="overflow-hidden rounded-[1.75rem] bg-[#173d2b] shadow-card"><img src="/images/service-design.webp" alt="Graphic design workstation with promotional artwork on screen" className="aspect-[16/10] w-full object-cover lg:aspect-[5/4]" fetchPriority="high" decoding="async"/></div>
    </section>
    <section aria-label="Design service benefits" className="mt-8 grid divide-y divide-[#c8d6c5] rounded-[1.25rem] border border-[#c8d6c5] bg-[#e7eee4] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {[["Designed around your brand","Your message, identity and audience."],["Built for the printed page","Format, readability and print preparation."],["Flexible service","Design on its own or as a complete campaign."]].map(([title,body])=><div key={title} className="p-5 sm:p-6"><h2 className="font-serif text-xl text-[#173d2b]">{title}</h2><p className="mt-1.5 text-sm leading-relaxed text-[#202820]/75">{body}</p></div>)}
    </section>
    <section id="formats" className="mt-14 scroll-mt-28 md:mt-20">
      <div className="grid items-end gap-4 md:grid-cols-[1fr_0.75fr]"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">What we design</p><h2 className="mt-3 font-serif text-4xl leading-tight text-[#202820] md:text-5xl">Every format. A purpose.</h2></div><p className="max-w-lg text-lg leading-relaxed text-muted">From a single postcard to a coordinated set of promotional materials, we'll help choose the right format for your message.</p></div>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{formats.map((format,i)=><article key={format.name} className="lift group flex flex-col overflow-hidden rounded-[1.5rem] border border-[#d3ddcf] bg-[#f7f4ec]"><div className="overflow-hidden"><img src={format.image} alt="" loading="lazy" decoding="async" className="aspect-[16/9] w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"/></div><div className="flex flex-1 flex-col p-5 sm:p-6"><p className="text-xs font-semibold tracking-[0.14em] text-[#255b39]">0{i+1} / FORMAT</p><h3 className="mt-2 font-serif text-2xl text-[#173d2b]">{format.name}</h3><p className="mt-2 flex-1 text-base leading-relaxed text-muted">{format.body}</p><a href="#quote" className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#255b39]">Discuss your design →</a></div></article>)}</div>
    </section>
    <section className="pr-nodesign mt-14 rounded-[1.75rem] bg-[#173d2b] px-6 py-9 text-[#f4f1ea] sm:px-10 md:mt-20 md:py-12">
      <div className="pr-nodesign-grid">
        <header className="pr-nodesign-copy"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">The creative approach</p><h2 className="mt-3 font-serif text-4xl leading-tight md:text-5xl">More than just a pretty layout.</h2><p className="mt-4 max-w-xl text-lg leading-relaxed text-white/85">A strong print piece puts the right information first. We focus on clear typography, a purposeful offer, relevant visuals and an easy next step for your audience.</p></header>
        <div className="pr-nodesign-stage-wrap"><DesignArtworkShowcase pieces={pieces}/></div>
        <div className="pr-nodesign-actions"><div className="divide-y divide-white/20">{[["Clear visual hierarchy","Help your audience understand your message quickly."],["Consistent brand identity","Use your approved logo, colours and photography."],["Print-ready preparation","Confirm dimensions, bleed and production requirements."]].map(([title,body])=><div key={title} className="py-4"><h3 className="font-serif text-xl">{title}</h3><p className="mt-1 text-sm leading-relaxed text-white/85">{body}</p></div>)}</div><TrackedLink href="#quote" event="quote_click" label="design-creative" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-[#f4f1ea] px-6 font-semibold text-[#173d2b]">Discuss Your Project →</TrackedLink></div>
      </div>
    </section>
    <section className="mt-14 md:mt-20"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">Our process</p><h2 className="mt-3 font-serif text-4xl text-[#202820] md:text-5xl">From idea to final artwork.</h2><ol className="mt-7 grid gap-4 md:grid-cols-3">{steps.map(([n,title,body])=><li key={n} className="rounded-[1.25rem] border border-[#d3ddcf] bg-white p-6"><span className="font-serif text-3xl text-[#255b39]">{n}</span><h3 className="mt-3 font-serif text-2xl text-[#173d2b]">{title}</h3><p className="mt-2 text-base leading-relaxed text-muted">{body}</p></li>)}</ol></section>
    <section className="mt-14 grid items-start gap-7 md:mt-20 md:grid-cols-[0.8fr_1.2fr] md:gap-12"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">Good to know</p><h2 className="mt-3 font-serif text-4xl text-[#202820]">Common questions.</h2><p className="mt-3 text-lg text-muted">You don't need to have your artwork or every detail ready.</p></div><FaqList items={faqs}/></section>
    <section id="quote" className="mt-14 grid scroll-mt-28 items-start gap-7 rounded-[1.75rem] border border-[#c8d6c5] bg-[#e7eee4] p-6 sm:p-8 md:mt-20 lg:grid-cols-[0.78fr_1.22fr] lg:gap-10"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">Let's create something</p><h2 className="mt-3 font-serif text-4xl leading-tight text-[#173d2b] md:text-5xl">Your next design starts here.</h2><p className="mt-4 text-lg leading-relaxed text-muted">Share what you need and we'll confirm your design scope, deliverables, timing and quote.</p><Link href="/printing" className="btn-line mt-6">Explore Printing Services →</Link></div><div className="rounded-[1.25rem] bg-white p-5 sm:p-7"><QuoteForm variant="general" sourcePath="/design" defaultService="Design services"/></div></section>
  </main>;
}
