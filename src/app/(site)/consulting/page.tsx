import type { Metadata } from "next";
import Link from "next/link";
import { Crumbs, FaqList } from "@/components/marketing";
import { JsonLd } from "@/components/JsonLd";
import { TrackView } from "@/components/TrackView";
import { TrackedLink } from "@/components/TrackedLink";
import { breadcrumbJsonLd, faqJsonLd, pageMeta, serviceJsonLd } from "@/lib/seo";
import { quoteHref } from "@/lib/direct-mail-services";

const title = "Direct Mail Consulting | Last Stop Mail";
const description = "Plan a smarter direct mail campaign around your audience, target neighbourhoods, budget and goals. Flexible direct mail consulting in Edmonton, Calgary and surrounding communities.";
export const metadata: Metadata = pageMeta({title,description,path:"/consulting"});
const href = quoteHref("Direct mail consulting");

const capabilities = [
  {n:"01",title:"Audience & neighbourhoods",body:"Identify the customers you want to reach and explore suitable communities using available household and postal-route data.",icon:"pin"},
  {n:"02",title:"Campaign strategy",body:"Clarify your goals, promotional message, timing and the action you want customers to take.",icon:"target"},
  {n:"03",title:"Budget & quantities",body:"Compare formats, print quantities and delivery options to plan around your budget.",icon:"budget"},
  {n:"04",title:"Distribution planning",body:"Determine whether eligible postal routes or coordinated doorstep delivery fit your project.",icon:"route"},
  {n:"05",title:"Creative direction",body:"Consider the right format, information hierarchy and call to action before starting the artwork.",icon:"design"},
  {n:"06",title:"Campaign measurement",body:"Discuss optional trackable QR codes, response measurement and available delivery records.",icon:"chart"},
];

const steps = [
  {n:"01",title:"Understand your business.",body:"Tell us what you want to achieve, who you want to reach and what you already have."},
  {n:"02",title:"Build a practical plan.",body:"Work through the audience, message, format, budget and delivery approach together."},
  {n:"03",title:"Move forward confidently.",body:"Use the agreed plan yourself, or have Last Stop Mail coordinate design, printing and delivery."},
];

const faqs = [
  {q:"Can I request consulting without a full-service campaign?",a:"Yes. Planning can be quoted as a standalone service. We confirm the scope and price before work begins."},
  {q:"Can you help me choose neighbourhoods?",a:"We can discuss your target audience and suitable neighbourhoods or eligible postal routes using available data. Exact coverage depends on the delivery method and project."},
  {q:"What if I don't have a budget or quantity in mind yet?",a:"That's fine. We can discuss practical options and the trade-offs between quantities, formats and distribution before you commit."},
  {q:"Can you handle the campaign after consulting?",a:"Yes. You can also request design, printing, delivery or a complete managed campaign."},
  {q:"Do you guarantee campaign results?",a:"No. We can help plan response measurement and review available results, but outcomes depend on the audience, offer, creative and other factors."},
];

function StrategyIcon({name}:{name:string}){
  const paths:Record<string,React.ReactNode>={
    pin:<><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    target:<><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></>,
    budget:<><rect x="4" y="5" width="16" height="14" rx="3"/><path d="M4 10h16M15 15h2"/></>,
    route:<><circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18h5a4 4 0 0 0 0-8H9a3 3 0 1 1 0-6h6"/></>,
    design:<><path d="m14 4 6 6-9 9-7 1 1-7 9-9Zm-2 2 6 6M5 13l6 6"/></>,
    chart:<><path d="M4 4v16h16M8 15l4-5 4 2 4-6"/></>,
  };
  return <svg aria-hidden="true" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function PlanningVisual(){
  return <figure className="relative isolate overflow-hidden rounded-[2rem] border border-[#c8d6c5] bg-[#e7eee4] p-4 shadow-card sm:p-6">
    <div className="flex items-start justify-between gap-3 border-b border-[#c8d6c5] pb-4"><div><p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#255b39]">Campaign planning</p><p className="mt-1 font-serif text-xl leading-tight text-[#173d2b] sm:text-2xl">A more intentional reach.</p></div><span className="rounded-full border border-[#c8d6c5] bg-white px-3 py-1.5 text-xs font-semibold text-[#255b39]">Illustrative</span></div>
    <div className="relative mt-4 overflow-hidden rounded-[1.25rem] border border-[#c8d6c5] bg-[#f7f4ec]">
      <svg viewBox="0 0 560 400" className="block w-full" role="img" aria-label="Illustration of neighbourhood blocks with selected areas and a proposed route">
        <defs><pattern id="strategy-houses" width="56" height="48" patternUnits="userSpaceOnUse"><rect x="7" y="8" width="18" height="12" rx="2" fill="#b8cbb6"/><rect x="32" y="8" width="17" height="12" rx="2" fill="#cbd8c5"/><rect x="7" y="28" width="18" height="12" rx="2" fill="#cbd8c5"/><rect x="32" y="28" width="17" height="12" rx="2" fill="#b8cbb6"/></pattern></defs>
        <rect width="560" height="400" fill="#f3efe6"/>
        <rect x="16" y="16" width="528" height="368" rx="14" fill="url(#strategy-houses)"/>
        <g stroke="#f9f7ef" strokeWidth="11" fill="none"><path d="M112 16v368M224 16v368M336 16v368M448 16v368M16 96h528M16 192h528M16 288h528"/></g>
        <g fill="#255b39" fillOpacity=".16" stroke="#255b39" strokeWidth="1.5" strokeDasharray="5 4"><rect x="120" y="104" width="96" height="80" rx="10"/><rect x="232" y="104" width="96" height="80" rx="10"/><rect x="232" y="200" width="96" height="80" rx="10"/><rect x="344" y="200" width="96" height="80" rx="10"/></g>
        <path d="M168 144H280V240H392" fill="none" stroke="#255b39" strokeWidth="3" strokeDasharray="7 6" strokeLinecap="round" strokeLinejoin="round"/>
        {[[168,144],[280,144],[280,240],[392,240]].map(([x,y])=><g key={x+"-"+y} transform={"translate("+x+" "+y+")"}><circle r="13" fill="#255b39" stroke="#fff" strokeWidth="3"/><circle r="4" fill="#fff"/></g>)}
      </svg>
      <div className="absolute bottom-3 left-3 rounded-xl border border-[#d3ddcf] bg-white/95 px-3 py-2 shadow-sm"><div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[#255b39]"/><span className="text-xs font-semibold text-[#173d2b]">Selected neighbourhoods</span></div><p className="mt-1 text-[0.7rem] text-muted">Example targeting layout</p></div>
    </div>
    <div className="mt-4 grid grid-cols-3 gap-2">{[["01","Audience"],["02","Coverage"],["03","Budget"]].map(([n,label])=><div key={n} className="rounded-xl border border-[#d3ddcf] bg-white/85 p-3"><p className="text-xs font-semibold text-[#255b39]">{n}</p><p className="mt-1 text-sm font-semibold text-[#173d2b]">{label}</p></div>)}</div>
    <figcaption className="mt-3 text-xs leading-relaxed text-muted">Illustrative planning concept, not live route data or a customer campaign.</figcaption>
  </figure>;
}

export default function ConsultingPage(){
  return <main>
    <TrackView type="service_view" label="/consulting" audience="advertiser"/>
    <JsonLd data={[serviceJsonLd({name:"Direct Mail Consulting",description,path:"/consulting"}),breadcrumbJsonLd([{name:"Home",path:"/"},{name:"Direct Mail Consulting",path:"/consulting"}]),faqJsonLd(faqs)]}/>
    <section className="shell px-4 pb-12 pt-8 md:pb-16 md:pt-12">
      <Crumbs items={[{name:"Home",href:"/"},{name:"Direct Mail Consulting"}]}/>
      <div className="mt-8 grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div>
          <p className="hero-line text-xs font-semibold uppercase tracking-[0.18em] text-[#255b39] sm:text-sm">Direct Mail Consulting</p>
          <h1 className="hero-line mt-4 font-serif text-[clamp(2.75rem,5.5vw,4.5rem)] leading-[1.04] tracking-[-0.035em] text-[#202820]">The right message.<br/><span className="text-[#255b39]">The right audience.</span></h1>
          <p className="hero-copy mt-5 max-w-xl text-lg leading-relaxed text-[#202820]/80 md:text-xl">Make every piece of mail more intentional. We help you plan your campaign around your goals, audience, neighbourhoods and budget — before anything goes to print.</p>
          <div className="hero-actions mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap"><TrackedLink href={href} event="quote_click" label="consulting-hero" className="btn w-full justify-center sm:w-auto">Discuss Your Campaign →</TrackedLink><a href="#planning" className="btn-line w-full justify-center sm:w-auto">Explore Our Approach</a></div>
          <p className="mt-4 text-sm text-muted">Standalone consulting or part of a full-service campaign.</p>
        </div>
        <PlanningVisual/>
      </div>
    </section>

    <section id="planning" className="scroll-mt-28 border-y border-[#ddd2bc] bg-[#f7f4ec]">
      <div className="shell grid items-center gap-8 px-4 py-12 md:grid-cols-[0.9fr_1.1fr] md:gap-12 md:py-16">
        <figure className="order-2 overflow-hidden rounded-[1.75rem] border border-[#ddd2bc] bg-white md:order-1"><img src="/images/community-postcard-format.webp" width={1536} height={2048} alt="An actual Last Stop Mail community postcard held in hand" className="aspect-[4/3] w-full object-cover object-[center_78%]" loading="lazy" decoding="async"/><figcaption className="px-5 py-3 text-sm text-muted">From the plan to the printed piece — an actual Last Stop Mail edition.</figcaption></figure>
        <div className="order-1 md:order-2"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">Before you print</p><h2 className="mt-3 font-serif text-4xl leading-tight text-[#202820] md:text-5xl">A better campaign begins with a better plan.</h2><p className="mt-4 text-lg leading-relaxed text-[#202820]/80">Direct mail is more than choosing a quantity and sending it out. A well-planned campaign considers who needs your service, what you want them to do and where your message should go.</p><p className="mt-3 text-lg leading-relaxed text-[#202820]/80">We help you make those decisions together, whether this is your first campaign or you’re planning the next one.</p></div>
      </div>
    </section>

    <section className="shell px-4 py-12 md:py-16" aria-labelledby="consulting-capabilities">
      <div className="mx-auto max-w-3xl text-center"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">Our capabilities</p><h2 id="consulting-capabilities" className="mt-3 font-serif text-4xl leading-tight text-[#202820] md:text-5xl">A strategy built around your business.</h2><p className="mt-3 text-lg text-muted">Six areas we can help you work through.</p></div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {capabilities.map((item,i)=><article key={item.n} className={"lift flex min-h-[15rem] flex-col rounded-[1.5rem] border border-[#d3ddcf] p-6 "+(i===0||i===5?"bg-[#173d2b] text-white":i===2||i===3?"bg-[#e7eee4] text-[#173d2b]":"bg-[#f7f4ec] text-[#173d2b]")}><div className="flex items-center justify-between gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl border border-current/20"><StrategyIcon name={item.icon}/></span><span className="font-serif text-sm opacity-70">{item.n}</span></div><h3 className="mt-5 font-serif text-2xl leading-tight">{item.title}</h3><p className="mt-3 text-base leading-relaxed opacity-90">{item.body}</p></article>)}
      </div>
    </section>

    <section className="border-y border-[#ddd2bc] bg-[#173d2b] text-white">
      <div className="shell px-4 py-12 md:py-16">
        <div className="max-w-3xl"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">The process</p><h2 className="mt-3 font-serif text-4xl leading-tight md:text-5xl">From an idea to a clear direction.</h2></div>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">{steps.map(step=><li key={step.n} className="border-t border-white/30 pt-5"><span className="font-serif text-3xl text-[#d1e2c8]">{step.n}</span><h3 className="mt-3 font-serif text-2xl">{step.title}</h3><p className="mt-3 text-base leading-relaxed text-white/85">{step.body}</p></li>)}</ol>
        <TrackedLink href={href} event="quote_click" label="consulting-process" className="mt-8 inline-flex min-h-11 items-center rounded-full bg-white px-6 py-3 font-semibold text-[#173d2b]">Discuss Your Campaign →</TrackedLink>
      </div>
    </section>

    <section className="shell grid gap-8 px-4 py-12 md:grid-cols-[0.75fr_1.25fr] md:gap-12 md:py-16"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">Good to know</p><h2 className="mt-3 font-serif text-4xl leading-tight text-[#202820]">Common questions.</h2><p className="mt-3 text-lg text-muted">You don't need to have every detail figured out to get started.</p></div><FaqList items={faqs}/></section>
    <section className="shell px-4 pb-12 md:pb-16"><div className="grid items-center gap-6 rounded-[1.75rem] border border-[#c8d6c5] bg-[#e7eee4] p-7 md:grid-cols-[1.3fr_0.7fr] md:p-10"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">One service or the whole campaign</p><h2 className="mt-3 font-serif text-3xl leading-tight text-[#173d2b] md:text-4xl">Ready when you are.</h2><p className="mt-3 text-lg leading-relaxed text-muted">Start with consulting or let us coordinate every step, from the first idea to the final delivery.</p></div><div className="flex flex-col gap-3 md:items-end"><TrackedLink href={href} event="quote_click" label="consulting-final" className="btn">Get a Quote →</TrackedLink><Link href="/direct-mail" className="btn-line">Full-Service Direct Mail</Link></div></div></section>
  </main>;
}
