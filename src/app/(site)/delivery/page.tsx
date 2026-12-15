import type { Metadata } from "next";
import { DeliveryMapShowcase } from "@/components/delivery/DeliveryMapShowcase";
import { Crumbs, FaqList, PriceList } from "@/components/marketing";
import { JsonLd } from "@/components/JsonLd";
import { QuoteForm } from "@/components/QuoteForm";
import { TrackView } from "@/components/TrackView";
import { TrackedLink } from "@/components/TrackedLink";
import { listContent } from "@/lib/content";
import {
  deliveryOptionPhotos,
  deliveryTransparencyPhoto,
  resolveDeliveryMethod,
} from "@/lib/delivery-assets";
import { breadcrumbJsonLd, faqJsonLd, pageMeta, serviceJsonLd } from "@/lib/seo";

const title = "Direct Mail & Flyer Delivery Edmonton & Calgary | Last Stop Mail";
const description =
  "Targeted flyer distribution and postcard delivery in Edmonton, Calgary, and nearby communities. Canada Post Neighbourhood Mail coordination and door-to-door delivery where routes allow.";

export const dynamic = "force-dynamic";
export const metadata: Metadata = pageMeta({ title, description, path: "/delivery" });

const neighbourhoodMailPoints = [
  "Neighbourhood and postal route targeting.",
  "Unaddressed flyer and postcard distribution.",
  "Mailing preparation and bundling.",
  "Coordination with Canada Post.",
  "Available mailing documentation.",
  "Distribution across eligible Canadian postal routes.",
];

const doorToDoorPoints = [
  "Targeted residential distribution.",
  "Flyer and postcard delivery.",
  "Door hanger distribution.",
  "Custom neighbourhood selection.",
  "GPS route tracking where available.",
  "Flexible distribution quantities.",
];

const comparisonRows = [
  ["How it reaches homes", "Canada Post carries unaddressed mail along postal routes.", "A coordinated walker delivers to homes in selected neighbourhoods."],
  ["Materials", "Flyers and postcards prepared to Neighbourhood Mail requirements.", "Flyers, postcards, and door hangers suited to the route."],
  ["Targeting", "Postal routes and the delivery points on those routes.", "Neighbourhoods you choose, where access is permitted."],
  ["Tracking & records", "Mailing documentation when it is available for the drop.", "GPS route tracking when it is recorded for that campaign."],
  ["Coverage", "Eligible Canadian postal routes, coordinated for your campaign.", "Where the location and campaign requirements allow it."],
] as const;

const transparencyFeatures = [
  {
    title: "Targeted Coverage",
    body: "Choose the communities that matter to your business.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M12 21s-6.5-5.2-6.5-10.2A6.5 6.5 0 0 1 12 4.3a6.5 6.5 0 0 1 6.5 6.5C18.5 15.8 12 21 12 21Z" />
        <circle cx="12" cy="10.8" r="2.2" />
      </svg>
    ),
  },
  {
    title: "Route Tracking",
    body: "GPS route records for applicable on-foot campaigns.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <circle cx="6" cy="17" r="2" />
        <circle cx="12" cy="8" r="2" />
        <circle cx="18" cy="14" r="2" />
        <path d="M7.7 15.4 10.4 9.6M13.6 9.2 16.4 12.6" />
      </svg>
    ),
  },
  {
    title: "Delivery Reporting",
    body: "Available distribution documentation.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="6" y="3.5" width="12" height="17" rx="1.5" />
        <path d="M9 8h6M9 12h6M9 16h3.5" />
        <path d="m9.5 11.5 1.2 1.2 2.3-2.4" />
      </svg>
    ),
  },
  {
    title: "Campaign Insights",
    body: "Optional trackable QR codes to measure engagement.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="4" y="4" width="7" height="7" rx="1" />
        <rect x="13" y="4" width="7" height="7" rx="1" />
        <rect x="4" y="13" width="7" height="7" rx="1" />
        <path d="M14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z" />
      </svg>
    ),
  },
];

const faqs = [
  {
    q: "How much does flyer delivery cost?",
    a: "Cost depends on household count, material type, neighbourhood coverage, and whether you choose Neighbourhood Mail or door-to-door distribution. Share your target area and quantity and we will confirm pricing with your quote.",
  },
  {
    q: "How many households can I target?",
    a: "Campaigns can cover a single neighbourhood, selected streets, or multiple postal routes. We confirm the household count and coverage options when preparing your quote.",
  },
  {
    q: "Can I choose specific neighbourhoods?",
    a: "Yes. Tell us the communities or routes that matter most and we will outline what is available for Neighbourhood Mail or coordinated door-to-door delivery in those areas.",
  },
  {
    q: "Can I supply my own printed materials?",
    a: "Yes. You can provide print-ready or already printed pieces, or ask us for printing and design assistance as part of the same project.",
  },
  {
    q: "Do you provide delivery tracking?",
    a: "Tracking and reporting depend on the selected campaign. Neighbourhood Mail may include mailing documentation when available, and applicable door-to-door campaigns can include GPS route records when they are captured for that drop.",
  },
  {
    q: "Where do you deliver?",
    a: "We focus on Edmonton, Calgary, and nearby communities. Canada Post Neighbourhood Mail can also reach eligible postal routes across Canada when that option fits your campaign.",
  },
  {
    q: "How far in advance should I book?",
    a: "Share the week you have in mind, especially if printing or design is included. We will confirm whether that timing works for preparation and delivery.",
  },
];

export default async function DeliveryPage({
  searchParams,
}: {
  searchParams: Promise<{ method?: string }>;
}) {
  const params = await searchParams;
  const prices = (await listContent("price", true)).filter((item) => item.meta.service === "delivery" || item.meta.service === "");
  const showcases = (await listContent("showcase", true));
  const optionPhotos = deliveryOptionPhotos(showcases);
  const transparencyPhoto = deliveryTransparencyPhoto(showcases);
  const selectedMethod = resolveDeliveryMethod(params.method);

  return (
    <main className="delivery-page shell px-4 py-12 md:py-16">
      <TrackView type="service_view" label="/delivery" audience="advertiser" />
      <JsonLd
        data={[
          serviceJsonLd({
            name: "Flyer and direct mail delivery",
            description,
            path: "/delivery",
            serviceType: "Flyer distribution",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Delivery", path: "/delivery" },
          ]),
          faqJsonLd(faqs),
        ]}
      />
      <Crumbs items={[{ name: "Home", href: "/" }, { name: "Direct Mail Delivery" }]} />

      <section className="delivery-hero mt-8 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 xl:gap-16">
        <div className="delivery-hero__copy">
          <p className="delivery-hero__eyebrow text-xs font-semibold uppercase tracking-[0.18em] text-blue">
            Direct Mail Delivery · Edmonton &amp; Calgary
          </p>
          <h1 className="delivery-hero__title mt-4 font-serif text-4xl leading-[1.08] tracking-tight text-navy sm:text-5xl md:text-6xl">
            The Right Homes.
            <br />
            <span className="text-[#255b39]">The Right Reach.</span>
          </h1>
          <p className="delivery-hero__body mt-5 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            Already have printed materials? We can coordinate distribution on its own, or combine it with design and printing. Choose Canada Post Neighbourhood Mail or doorstep distribution where available.
          </p>
          <div className="delivery-hero__actions hero-actions mt-8 flex flex-wrap gap-3">
            <TrackedLink href="#quote" event="quote_click" label="delivery-hero" className="btn group gap-2">
              Get a Free Quote
              <span className="nudge" aria-hidden="true">
                →
              </span>
            </TrackedLink>
            <a href="#delivery-options" className="btn-line group gap-2">
              Explore Delivery Options
              <span className="nudge" aria-hidden="true">
                →
              </span>
            </a>
          </div>
        </div>
        <div className="delivery-hero__visual">
          <DeliveryMapShowcase />
        </div>
      </section>

      <section id="delivery-options" className="mt-20 scroll-mt-24">
        <div className="watch mx-auto max-w-2xl text-center">
          <h2 className="font-serif text-3xl text-[#255b39] md:text-4xl">Two Ways to Reach Your Community.</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted md:text-base">
            Choose the distribution method that works best for your campaign.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <article className="dl-option-card dl-option-card-light watch lift group flex flex-col overflow-hidden rounded-[1.75rem] border border-[#d7e4db] bg-[#f7f4ec]">
            <figure className="dl-option-media">
              <img
                src="/images/service-delivery.webp"
                alt="Illustrative scene of mail preparation beside community mailboxes"
                className="aspect-[16/10] w-full object-cover"
                loading="lazy"
                decoding="async"
              />
              <figcaption className="px-4 py-2 text-xs text-muted">Illustrative postal delivery scene. Postal delivery is performed by Canada Post.</figcaption>
            </figure>
            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <span className="mt-1 text-[#255b39]" aria-hidden="true">
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="3" y="6" width="18" height="12" rx="1.5" />
                    <path d="m4 8 8 6 8-6" />
                  </svg>
                </span>
                <div>
                  <h3 className="font-serif text-2xl text-navy">Canada Post Neighbourhood Mail</h3>
                  <p className="mt-2 text-sm leading-relaxed text-navy/75">
                    Reach households across selected eligible postal routes.
                  </p>
                </div>
              </div>
              <div className="my-5 h-px bg-[#d7e4db]" />
              <ul className="space-y-2.5 text-sm leading-relaxed text-navy/85">
                {neighbourhoodMailPoints.map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <span className="mt-0.5 text-[#255b39]" aria-hidden="true">
                      ✓
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <TrackedLink
                href="/delivery?method=neighbourhood-mail#quote"
                event="quote_click"
                label="delivery-neighbourhood-mail"
                className="btn group mt-8 w-full gap-2 sm:w-auto"
              >
                Request a Quote
                <span className="nudge" aria-hidden="true">
                  →
                </span>
              </TrackedLink>
            </div>
          </article>

          <article className="dl-option-card dl-option-card-dark watch lift group flex flex-col overflow-hidden rounded-[1.75rem] bg-[#173d2b] text-white">
            {optionPhotos.doorToDoor ? (
              <div className="dl-option-media">
                <img
                  src={optionPhotos.doorToDoor.src}
                  alt={optionPhotos.doorToDoor.alt}
                  className="aspect-[16/10] w-full object-cover"
                  loading="lazy"
                />
              </div>
            ) : null}
            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <span className="mt-1 text-white/90" aria-hidden="true">
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <ellipse cx="8" cy="7.5" rx="2.2" ry="3" />
                    <path d="M7.2 11.2c-.8 1.6-.6 3.4.4 4.6.7.8 1.8 1 2.6.4" />
                    <ellipse cx="15.5" cy="9" rx="2.2" ry="3" />
                    <path d="M14.7 12.7c-.8 1.6-.6 3.4.4 4.6.7.8 1.8 1 2.6.4" />
                  </svg>
                </span>
                <div>
                  <h3 className="font-serif text-2xl text-white">Door-to-Door Delivery</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/75">
                    Connect with homeowners in your chosen neighbourhoods.
                  </p>
                </div>
              </div>
              <div className="my-5 h-px bg-white/20" />
              <ul className="space-y-2.5 text-sm leading-relaxed text-white/90">
                {doorToDoorPoints.map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <span className="mt-0.5 text-white" aria-hidden="true">
                      ✓
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <TrackedLink
                href="/delivery?method=door-to-door#quote"
                event="quote_click"
                label="delivery-door-to-door"
                className="group mt-8 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#f7f4ec] px-5 py-2.5 text-sm font-semibold text-[#173d2b] transition hover:bg-white sm:w-auto"
              >
                Request a Quote
                <span className="nudge" aria-hidden="true">
                  →
                </span>
              </TrackedLink>
            </div>
          </article>
        </div>
      </section>

      <section className="dl-transparency watch mt-20 scroll-mt-24 rounded-[2rem] bg-[#e6ebe3] px-6 py-10 sm:px-10 sm:py-12">
        <div className={transparencyPhoto ? "grid items-start gap-10 lg:grid-cols-[1.15fr_0.85fr]" : ""}>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#255b39]">Delivery with Confidence</p>
            <h2 className="mt-3 font-serif text-3xl text-[#255b39] md:text-4xl">Know Where Your Message Goes.</h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#255b39]/80 md:text-base">
              From neighbourhood selection to delivery reporting, we help you understand how your campaign reaches your
              intended audience. Tracking and reporting apply only when available for the selected campaign.
            </p>
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              {transparencyFeatures.map((feature) => (
                <div key={feature.title} className="dl-feature flex gap-3">
                  <span className="mt-0.5 h-9 w-9 shrink-0 text-[#255b39]">{feature.icon}</span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#255b39]">{feature.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#255b39]/75">{feature.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {transparencyPhoto ? (
            <figure className="dl-transparency-media overflow-hidden rounded-[1.5rem] border border-[#c5d4c0]/80 bg-white/50 shadow-card">
              <img
                src={transparencyPhoto.src}
                alt={transparencyPhoto.alt}
                className="aspect-[16/10] w-full object-cover"
                loading="lazy"
              />
            </figure>
          ) : null}
        </div>
      </section>

      <section className="mt-20">
        <div className="watch">
          <h2 className="font-serif text-3xl text-navy md:text-4xl">Delivery comparison</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted md:text-base">
            A clear look at how Canada Post Neighbourhood Mail and coordinated door-to-door distribution differ.
          </p>
        </div>

        <div className="mt-6 space-y-3 md:hidden">
          {comparisonRows.map(([label, post, door]) => (
            <article key={label} className="watch rounded-2xl border border-[#d7e4db] bg-white p-4 text-sm">
              <h3 className="font-medium text-navy">{label}</h3>
              <p className="mt-2 text-muted">
                <span className="font-medium text-navy/80">Neighbourhood Mail:</span> {post}
              </p>
              <p className="mt-1 text-muted">
                <span className="font-medium text-navy/80">Door-to-door:</span> {door}
              </p>
            </article>
          ))}
        </div>

        <div className="watch mt-6 hidden overflow-hidden rounded-3xl border border-[#d7e4db] bg-white md:block">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Comparison of Canada Post Neighbourhood Mail and door-to-door delivery</caption>
            <thead className="bg-[#f7f4ec] text-navy">
              <tr>
                <th className="px-5 py-3.5 font-medium" scope="col">
                  &nbsp;
                </th>
                <th className="px-5 py-3.5 font-medium" scope="col">
                  Canada Post Neighbourhood Mail
                </th>
                <th className="px-5 py-3.5 font-medium" scope="col">
                  Door-to-door delivery
                </th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map(([label, post, door]) => (
                <tr key={label} className="border-t border-[#d7e4db]">
                  <th className="px-5 py-3.5 font-medium text-navy" scope="row">
                    {label}
                  </th>
                  <td className="px-5 py-3.5 text-muted">{post}</td>
                  <td className="px-5 py-3.5 text-muted">{door}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {prices.length > 0 ? (
        <section className="mt-20">
          <h2 className="font-serif text-3xl text-navy">Delivery ranges</h2>
          <div className="mt-6">
            <PriceList
              items={prices.map((item) => ({
                title: item.title,
                amount: item.meta.amount || item.subtitle,
                body: item.body,
                inclusions: item.meta.inclusions || "",
              }))}
            />
          </div>
        </section>
      ) : null}

      <section className="mt-20">
        <h2 className="watch font-serif text-3xl text-navy md:text-4xl">Frequently Asked Questions</h2>
        <div className="watch mt-6">
          <FaqList items={faqs} />
        </div>
      </section>

      <section id="quote" className="mt-20 scroll-mt-24">
        <div className="watch">
          <h2 className="font-serif text-3xl text-navy md:text-4xl">Request a delivery quote</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted md:text-base">
            Tell us the city and, if you know it, the neighbourhood. Delivery dates and final pricing are confirmed with
            your quote.
          </p>
        </div>
        <div className="watch mt-6 max-w-3xl rounded-[1.75rem] border border-[#d7e4db] bg-white p-5 shadow-card sm:p-7">
          <QuoteForm
            key={selectedMethod || "delivery-default"}
            variant="delivery"
            sourcePath="/delivery"
            defaultDeliveryMethod={selectedMethod}
          />
        </div>
      </section>
    </main>
  );
}
