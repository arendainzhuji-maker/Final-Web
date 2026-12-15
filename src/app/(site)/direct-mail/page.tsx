import type { Metadata } from "next";
import Link from "next/link";
import { CampaignSteps } from "@/components/direct-mail/CampaignSteps";
import { DirectMailFaq } from "@/components/direct-mail/DirectMailFaq";
import { PrintShowcase } from "@/components/direct-mail/PrintShowcase";
import { Crumbs } from "@/components/marketing";
import { JsonLd } from "@/components/JsonLd";
import { TrackView } from "@/components/TrackView";
import { TrackedLink } from "@/components/TrackedLink";
import { breadcrumbJsonLd, pageMeta, serviceJsonLd } from "@/lib/seo";

const title = "Direct Mail Campaigns Edmonton & Calgary | Last Stop Mail";
const description =
  "Done-for-you direct mail marketing for Edmonton and Calgary businesses. Last Stop Mail plans the neighbourhoods, designs the piece, prints it, and coordinates Canada Post or door-to-door delivery.";

export const dynamic = "force-dynamic";
export const metadata: Metadata = pageMeta({ title, description, path: "/direct-mail" });

const quoteHref = "/quote?service=Full-service%20direct%20mail%20campaign";

const formats = [
  {
    name: "Postcards",
    body: "Compact and durable — ideal for Neighbourhood Mail and for offers that need a clear headline, a photo, and a scannable call to action.",
    accent: "bg-[#dfe7da]",
  },
  {
    name: "Flyers",
    body: "More room for detail when you need to explain a service, list offers, or share a neighbourhood story across a single sheet.",
    accent: "bg-[#ebe4d4]",
  },
  {
    name: "Door Hangers",
    body: "Built for door-to-door routes. They stay visible at the door and work well for reminders, introductions, and local promotions.",
    accent: "bg-[#dfe7da]",
  },
];

const pricingFactors = [
  "Number of households",
  "Selected neighbourhoods",
  "Print format and quantity",
  "Design requirements",
  "Distribution method",
];

export default function DirectMailPage() {
  return (
    <main className="direct-mail-page shell px-4 py-12 md:py-16">
      <TrackView type="service_view" label="/direct-mail" audience="advertiser" />
      <JsonLd
        data={[
          serviceJsonLd({ name: "Direct mail campaigns", description, path: "/direct-mail" }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Direct mail", path: "/direct-mail" },
          ]),
        ]}
      />
      <Crumbs items={[{ name: "Home", href: "/" }, { name: "Direct mail" }]} />

      <section className="dm-hero mt-8 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 xl:gap-16">
        <div className="dm-hero__copy">
          <p className="dm-hero__eyebrow text-xs font-semibold uppercase tracking-[0.18em] text-blue">
            Direct Mail · Edmonton &amp; Calgary
          </p>
          <h1 className="dm-hero__title mt-4 font-serif text-4xl leading-[1.08] tracking-tight text-navy sm:text-5xl md:text-6xl">
            Your Business.
            <br />
            <span className="text-[#255b39]">Their Doorstep.</span>
            <br />
            Real Connections.
          </h1>
          <p className="dm-hero__body mt-5 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            From initial strategy to final delivery, we coordinate your entire direct mail campaign: audience planning, design, printing, distribution and available reporting. No previous direct mail experience needed.
          </p>
          <div className="dm-hero__actions hero-actions mt-8 flex flex-wrap gap-3">
            <TrackedLink href={quoteHref} event="quote_click" label="direct-mail-hero" className="btn group gap-2">
              Get a Free Quote
              <span className="nudge" aria-hidden="true">
                →
              </span>
            </TrackedLink>
          </div>
        </div>
        <div className="dm-hero__visual">
          <PrintShowcase />
        </div>
      </section>

      <section className="mt-20">
        <div className="watch max-w-2xl">
          <h2 className="font-serif text-3xl text-navy md:text-4xl">Your Message. The Right Format.</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted md:text-base">
            Choose the piece that fits how your offer should land — then we design, print, and prepare it for delivery.
          </p>
        </div>
        <div className="dm-format-media watch media-reveal mt-8 overflow-hidden rounded-[2rem]">
          <img
            src="/images/print-product-spread.jpg"
            alt="Last Stop Mail postcards, flyers, door hangers and mailing materials arranged for a local campaign"
            className="aspect-[16/9] w-full object-cover object-center sm:aspect-[21/9]"
            loading="lazy"
          />
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {formats.map((format) => (
            <article key={format.name} className={`dm-format-card watch lift group rounded-[1.75rem] ${format.accent} p-6`}>
              <h3 className="font-serif text-2xl text-navy">{format.name}</h3>
              <p className="mt-3 text-sm leading-relaxed text-navy/80">{format.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-20">
        <div className="watch">
          <h2 className="font-serif text-3xl text-[#255b39] md:text-4xl">From Your Idea to Their Doorstep.</h2>
          <p className="mt-3 text-base text-muted md:text-lg">One team. One complete campaign.</p>
        </div>
        <CampaignSteps />
      </section>

      <section className="mt-20">
        <div className="watch max-w-2xl">
          <h2 className="font-serif text-3xl text-navy md:text-4xl">The Right Way to Reach Your Community.</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted md:text-base">
            Two distribution options — chosen for your neighbourhoods, piece, and timing. Ask us about either method when
            you request a quote.
          </p>
        </div>
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <article className="dm-option-card dm-option-card-light watch lift group rounded-[1.75rem] bg-[#dfe7da] p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]/70">Option 01</p>
            <h3 className="mt-3 font-serif text-2xl text-navy md:text-3xl">Canada Post Neighbourhood Mail</h3>
            <p className="mt-3 text-sm leading-relaxed text-navy/80">
              Unaddressed postal distribution across selected neighbourhood routes. Useful when you want broad household
              coverage through Canada Post delivery streams. We prepare and coordinate the mailing — this is not an
              official Canada Post partnership.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-navy">
              <li className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#255b39]" aria-hidden="true" />
                Neighbourhood and postal route targeting
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#255b39]" aria-hidden="true" />
                Mailing preparation and bundling for the drop
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#255b39]" aria-hidden="true" />
                Trackable QR codes on the printed piece where you want visit insight
              </li>
            </ul>
            <TrackedLink
              href={`${quoteHref}&product=Canada%20Post%20Neighbourhood%20Mail`}
              event="quote_click"
              label="direct-mail-canadapost"
              className="group mt-6 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[#255b39]"
            >
              Inquire about Neighbourhood Mail
              <span className="nudge" aria-hidden="true">
                →
              </span>
            </TrackedLink>
          </article>
          <article className="dm-option-card dm-option-card-dark watch lift group rounded-[1.75rem] bg-[#173d2b] p-6 text-white sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/55">Option 02</p>
            <h3 className="mt-3 font-serif text-2xl md:text-3xl">Coordinated Door-to-Door</h3>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              Walking routes for flyers, postcards, and door hangers where doorstep or door-hanger delivery is permitted.
              Ideal when you want a tighter set of streets and a closer hand on the route itself.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-white/90">
              <li className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/70" aria-hidden="true" />
                Custom neighbourhood and street selection
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/70" aria-hidden="true" />
                GPS route tracking where that record is available for the campaign
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/70" aria-hidden="true" />
                Trackable QR codes to measure interest from the drop
              </li>
            </ul>
            <TrackedLink
              href={`${quoteHref}&product=Door-to-door%20distribution`}
              event="quote_click"
              label="direct-mail-doortodoor"
              className="group mt-6 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-white"
            >
              Inquire about door-to-door
              <span className="nudge" aria-hidden="true">
                →
              </span>
            </TrackedLink>
          </article>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-muted">
          Results vary by offer, season, and neighbourhood. We help you plan thoughtfully — we do not guarantee advertising
          outcomes.
        </p>
      </section>

      <section className="mt-20 max-w-3xl">
        <div className="watch">
          <h2 className="font-serif text-3xl text-navy md:text-4xl">A Campaign Built Around Your Business.</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted md:text-base">
            Every quote is personalized. Pricing depends on the shape of your campaign — not a one-size list.
          </p>
        </div>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {pricingFactors.map((factor) => (
            <li
              key={factor}
              className="dm-factor watch flex items-center gap-3 rounded-2xl border border-[#d7e4db] bg-white px-4 py-3 text-sm text-navy"
            >
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#255b39]" aria-hidden="true" />
              {factor}
            </li>
          ))}
        </ul>
        <p className="watch mt-5 text-sm leading-relaxed text-muted">
          Request a personalized quote based on your campaign requirements. We confirm pricing and timing together before
          anything goes to print.
        </p>
        <TrackedLink href={quoteHref} event="quote_click" label="direct-mail-pricing" className="btn group mt-6 gap-2">
          Get a Free Quote
          <span className="nudge" aria-hidden="true">
            →
          </span>
        </TrackedLink>
      </section>

      <section className="mt-20">
        <h2 className="watch font-serif text-3xl text-navy md:text-4xl">Frequently Asked Questions</h2>
        <div className="watch mt-6">
          <DirectMailFaq />
        </div>
      </section>

      <section className="dm-final-cta watch mt-16 overflow-hidden rounded-[2rem] px-6 py-12 text-center text-white sm:px-10 sm:py-14">
        <div className="dm-final-cta-pattern" aria-hidden="true" />
        <div className="relative mx-auto max-w-2xl">
          <span className="mx-auto flex h-10 w-10 items-center justify-center text-white/80" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-8 w-8">
              <rect x="3.5" y="6.5" width="17" height="11" rx="1.5" />
              <path d="m4 8 8 5.5L20 8" />
            </svg>
          </span>
          <h2 className="mt-4 font-serif text-3xl leading-tight sm:text-4xl md:text-[2.75rem]">
            Let&apos;s Get Your Business Into More Homes.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/80 md:text-base">
            Tell us who you&apos;d like to reach. We&apos;ll help you put together a campaign that fits your business, goals
            and budget.
          </p>
          <TrackedLink
            href={quoteHref}
            event="quote_click"
            label="direct-mail-final-cta"
            className="group mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#f4f1ea] px-6 text-sm font-semibold text-[#255b39]"
          >
            Get a Free Quote
            <span className="nudge" aria-hidden="true">
              →
            </span>
          </TrackedLink>
          <p className="mt-6 text-xs font-medium uppercase tracking-[0.2em] text-white/55">Designed. Printed. Delivered.</p>
        </div>
      </section>

      <p className="mt-8 text-center text-sm text-muted">
        Prefer to start with printing only?{" "}
        <Link href="/printing" className="font-semibold text-[#255b39] hover:underline">
          See printing &amp; design
        </Link>
      </p>
    </main>
  );
}
