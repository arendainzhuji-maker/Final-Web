import Link from "next/link";
import { Crumbs, FaqList } from "@/components/marketing";
import { JsonLd } from "@/components/JsonLd";
import { TrackView } from "@/components/TrackView";
import { TrackedLink } from "@/components/TrackedLink";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo";
import { quoteHref } from "@/lib/direct-mail-services";

export type ServiceDetail = {
  path: string; label: string; headline: string; intro: string; service: string;
  image?: string; imageAlt?: string; imageCaption?: string; points: {title: string; body: string}[];
  steps: {title: string; body: string}[]; faqs: {q: string; a: string}[];
};

export function ServiceDetailPage({ detail }: { detail: ServiceDetail }) {
  const href = quoteHref(detail.service);
  return <main>
    <TrackView type="service_view" label={detail.path} audience="advertiser"/>
    <JsonLd data={[serviceJsonLd({name:detail.label,description:detail.intro,path:detail.path}),breadcrumbJsonLd([{name:"Home",path:"/"},{name:detail.label,path:detail.path}])]} />
    <section className="shell px-4 py-9 md:py-14">
      <Crumbs items={[{name:"Home",href:"/"},{name:detail.label}]}/>
      <div className="mt-7 grid items-center gap-8 md:grid-cols-2 md:gap-12">
        <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">{detail.label}</p><h1 className="mt-3 font-serif text-[clamp(2.7rem,5.5vw,4.6rem)] leading-[1.05] tracking-tight text-[#202820]">{detail.headline}</h1><p className="mt-5 text-lg leading-relaxed text-muted md:text-xl">{detail.intro}</p><div className="mt-6 flex flex-wrap gap-3"><TrackedLink href={href} event="quote_click" label={detail.path+"-hero"} className="btn">Get a Quote →</TrackedLink><a href="#services" className="btn-line">Explore what's included</a></div></div>
        {detail.image ? <figure className="overflow-hidden rounded-[1.5rem] border border-[#d3ddcf] bg-[#f7f4ec]"><img src={detail.image} alt={detail.imageAlt || ""} className="aspect-[16/10] w-full object-cover" fetchPriority="high" decoding="async"/>{detail.imageCaption ? <figcaption className="px-4 py-3 text-xs text-muted">{detail.imageCaption}</figcaption> : null}</figure> : <div className="rounded-[1.5rem] bg-[#173d2b] p-7 text-white md:p-10"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">A plan before you print</p><h2 className="mt-3 font-serif text-3xl md:text-4xl">The right message. The right audience.</h2><div className="mt-6 space-y-3">{detail.steps.map((step,i)=><div key={step.title} className="flex items-center gap-3 border-t border-white/20 pt-3"><span className="text-sm text-white/70">0{i+1}</span><span className="font-serif text-xl">{step.title}</span></div>)}</div></div>}
      </div>
    </section>
    <section id="services" className="scroll-mt-28 border-y border-[#ddd2bc] bg-[#f7f4ec]"><div className="shell px-4 py-11 md:py-15"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">Our capabilities</p><h2 className="mt-2 font-serif text-4xl text-[#202820]">How we can help.</h2><div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{detail.points.map((point,i)=><article key={point.title} className="rounded-[1.25rem] border border-[#d3ddcf] bg-white p-6"><p className="text-xs font-semibold tracking-widest text-[#255b39]">0{i+1}</p><h3 className="mt-3 font-serif text-2xl text-[#173d2b]">{point.title}</h3><p className="mt-2 text-base leading-relaxed text-muted">{point.body}</p></article>)}</div></div></section>
    <section className="shell px-4 py-12 md:py-16"><h2 className="font-serif text-4xl text-[#202820]">How it works.</h2><ol className="mt-6 grid gap-4 md:grid-cols-3">{detail.steps.map((step,i)=><li key={step.title} className="border-t-2 border-[#255b39] pt-4"><p className="text-sm font-semibold text-[#255b39]">STEP 0{i+1}</p><h3 className="mt-2 font-serif text-2xl text-[#173d2b]">{step.title}</h3><p className="mt-2 text-base leading-relaxed text-muted">{step.body}</p></li>)}</ol></section>
    <section className="shell px-4 pb-12"><h2 className="mb-5 font-serif text-3xl text-[#202820]">Common questions.</h2><FaqList items={detail.faqs}/></section>
    <section className="shell px-4 pb-12"><div className="rounded-[1.5rem] bg-[#173d2b] p-7 text-white md:p-10"><h2 className="font-serif text-3xl md:text-4xl">Start with what you need.</h2><p className="mt-3 max-w-xl text-lg text-white/85">Use this service on its own or combine it with other direct mail services. We'll confirm pricing and scope before work begins.</p><div className="mt-6 flex flex-wrap gap-3"><TrackedLink href={href} event="quote_click" label={detail.path+"-final"} className="inline-flex min-h-11 items-center rounded-full bg-white px-5 py-3 font-semibold text-[#173d2b]">Get a Quote →</TrackedLink><Link href="/#services" className="inline-flex min-h-11 items-center rounded-full border border-white/60 px-5 py-3 text-white">All Services</Link></div></div></section>
  </main>;
}
