import type { Metadata } from "next";
import Link from "next/link";
import { PrintingFaq } from "@/components/printing/PrintingFaq";
import { PrintingHeroShowcase } from "@/components/printing/PrintingHeroShowcase";
import { Crumbs, PriceList } from "@/components/marketing";
import { JsonLd } from "@/components/JsonLd";
import { QuoteForm } from "@/components/QuoteForm";
import { TrackView } from "@/components/TrackView";
import { TrackedLink } from "@/components/TrackedLink";
import { listContent } from "@/lib/content";
import { heroPieceMap, mergePrintingProducts } from "@/lib/printing-products";
import { mediaPublicUrl } from "@/lib/media-url";
import { breadcrumbJsonLd, pageMeta, serviceJsonLd } from "@/lib/seo";

const title = "Commercial Printing Services Edmonton & Calgary | Last Stop Mail";
const description =
  "Professional flyer, postcard, door hanger, and business card printing with graphic design support for Edmonton and Calgary businesses. Print-ready files welcome.";

export const dynamic = "force-dynamic";
export const metadata: Metadata = pageMeta({ title, description, path: "/printing" });

const considerations = [
  {
    title: "Print dimensions",
    body: "We'll size your piece for how it will be used — from a postcard in the mail to a flyer at the door.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="4" y="6" width="16" height="12" rx="1.5" />
        <path d="M8 10h8M8 14h5" />
      </svg>
    ),
  },
  {
    title: "Paper and cardstock",
    body: "Choose a weight and feel that suits your brand and how long the piece needs to last.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M6 4.5h9l3 3V19.5A1.5 1.5 0 0 1 16.5 21h-10.5A1.5 1.5 0 0 1 4.5 19.5v-13.5A1.5 1.5 0 0 1 6 4.5Z" />
        <path d="M15 4.5V8h3.5" />
      </svg>
    ),
  },
  {
    title: "Matte or gloss finishes",
    body: "Pick the finish that best matches your look — soft and readable, or bright and polished.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M5 7.5h14v11H5z" />
        <path d="M8 7.5V5.5h8v2" />
        <path d="M9 12.5h6M9 15.5h4" />
      </svg>
    ),
  },
  {
    title: "Quantity",
    body: "Order what you need for the drop, the event, or the run ahead — small batches or larger campaigns.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="3.5" y="8" width="8" height="10" rx="1" />
        <rect x="12.5" y="5" width="8" height="13" rx="1" />
      </svg>
    ),
  },
  {
    title: "Artwork preparation",
    body: "Send print-ready files or ask us to design and prepare everything before it goes to press.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z" />
        <path d="m13.5 6.5 3 3" />
      </svg>
    ),
  },
  {
    title: "Turnaround",
    body: "Share your preferred completion date and we'll confirm a realistic schedule with your quote.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <circle cx="12" cy="13" r="7" />
        <path d="M12 10v3.5l2 1.5M9 4h6" />
      </svg>
    ),
  },
];

export default async function PrintingPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  const params = await searchParams;
  const prices = (await listContent("price", true)).filter((item) => item.meta.service === "printing" || item.meta.service === "");
  const showcases = (await listContent("showcase", true));
  const heroPieces = heroPieceMap(showcases);
  const productPhotos = showcases.filter((item) => item.meta.slot === "printing" || item.meta.slot === "printing-product");
  const products = mergePrintingProducts(
    productPhotos.map((item) => ({
      title: item.title,
      subtitle: item.subtitle,
      body: item.body,
      imagePath: item.imagePath,
    })),
  );

  return (
    <main className="printing-page shell px-4 py-12 md:py-16">
      <TrackView type="service_view" label="/printing" audience="advertiser" />
      <JsonLd
        data={[
          serviceJsonLd({ name: "Commercial printing", description, path: "/printing" }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Printing", path: "/printing" },
          ]),
        ]}
      />
      <Crumbs items={[{ name: "Home", href: "/" }, { name: "Printing Services" }]} />

      <section className="printing-hero mt-8 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 xl:gap-16">
        <div className="printing-hero__copy">
          <p className="printing-hero__eyebrow text-xs font-semibold uppercase tracking-[0.18em] text-blue">
            Printing Services · Edmonton &amp; Calgary
          </p>
          <h1 className="printing-hero__title mt-4 font-serif text-[clamp(2.8rem,5.8vw,4.8rem)] leading-[1.03] tracking-[-0.035em] text-navy">
            Print with purpose.
            <br />
            <span className="text-[#255b39]">Make it memorable.</span>
          </h1>
          <p className="printing-hero__lead mt-5 max-w-xl text-lg font-medium leading-relaxed text-navy md:text-xl">
            Commercial printing, made for your business.
          </p>
          <p className="printing-hero__body mt-3 max-w-xl text-lg leading-relaxed text-muted">
            From postcards and flyers to business cards and door hangers, we coordinate production through printing partners. Bring print-ready files or ask us for design assistance.
          </p>
          <div className="printing-hero__actions hero-actions mt-8 flex flex-wrap gap-3">
            <TrackedLink href="#quote" event="quote_click" label="printing-hero" className="btn group gap-2">
              Get a Free Quote
              <span className="nudge" aria-hidden="true">
                →
              </span>
            </TrackedLink>
            <a href="#products" className="btn-line group gap-2">
              Explore Products
              <span className="nudge" aria-hidden="true">
                →
              </span>
            </a>
          </div>
        </div>
        <div className="printing-hero__visual">
          <div className="overflow-hidden rounded-[1.75rem] bg-[#173d2b] shadow-card"><img src="/images/service-printing.webp" alt="Commercial printing equipment and printed marketing materials" className="aspect-[16/10] w-full object-cover lg:aspect-[5/4]" fetchPriority="high" decoding="async"/></div>
        </div>
      </section>

      <section aria-label="Printing service benefits" className="mt-8 grid divide-y divide-[#c8d6c5] rounded-[1.25rem] border border-[#c8d6c5] bg-[#e7eee4] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {[["Flexible print quantities","From smaller batches to larger campaigns."],["Materials that fit your purpose","Paper, cardstock and finishing options."],["Coordinated production","One point of contact for your print order."]].map(([title,body])=><div key={title} className="p-5 sm:p-6"><h2 className="font-serif text-xl text-[#173d2b]">{title}</h2><p className="mt-1.5 text-sm leading-relaxed text-muted">{body}</p></div>)}
      </section>
      <section id="products" className="mt-14 scroll-mt-28 md:mt-20">
        <div className="grid items-end gap-4 md:grid-cols-[1fr_0.75fr]"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">Explore our print products</p><h2 className="mt-3 font-serif text-4xl leading-tight text-[#202820] md:text-5xl">Find the right print for your business.</h2></div><p className="max-w-lg text-lg leading-relaxed text-muted">Choose the format that fits your message. We'll confirm quantities, materials and finishing options with your quote.</p></div>
        <div className="pr-product-grid mt-8">
          {products.map((product) => {
            const src = product.imagePath ? mediaPublicUrl(product.imagePath) : product.publicSrc || null;
            return (
              <article key={product.name} className="pr-product-card watch lift group flex flex-col overflow-hidden rounded-[1.5rem] border border-[#d3ddcf] bg-[#f7f4ec]">
                {src ? (
                  <div className="pr-product-media">
                    <img src={src} alt={product.imageAlt || product.name} className="h-full w-full object-cover" loading="lazy" />
                  </div>
                ) : null}
                <div className={`flex flex-1 flex-col p-5 ${src ? "" : "pt-6"}`}>
                  <h3 className="font-serif text-2xl text-navy">{product.name}</h3>
                  <p className="mt-2 flex-1 text-base leading-relaxed text-muted">{product.body}</p>
                  <Link
                    href={`/printing?product=${encodeURIComponent(product.quoteValue)}#quote`}
                    className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-[#255b39]"
                  >
                    Request a Quote
                    <span className="nudge ml-1" aria-hidden="true">
                      →
                    </span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mt-14 grid items-center gap-8 rounded-[1.75rem] bg-[#173d2b] p-6 text-[#f4f1ea] sm:p-10 md:mt-20 lg:grid-cols-2 lg:gap-12">
        <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">From file to finished piece</p><h2 className="mt-3 font-serif text-4xl leading-tight md:text-5xl">The details make the difference.</h2><p className="mt-4 text-lg leading-relaxed text-white/85">A great printed piece starts with the right specifications. We'll work with you to confirm artwork, size, stock, finish and quantity, then coordinate production through our printing partners.</p><div className="mt-6 grid gap-3 sm:grid-cols-2"><div className="rounded-xl border border-white/20 p-4"><h3 className="font-serif text-xl">Have your files?</h3><p className="mt-2 text-sm text-white/85">Send your artwork for print preparation.</p><a href="#quote" className="mt-2 inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4">Request printing →</a></div><div className="rounded-xl border border-white/20 p-4"><h3 className="font-serif text-xl">Need a design?</h3><p className="mt-2 text-sm text-white/85">Start with our dedicated design service.</p><Link href="/design" className="mt-2 inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4">Explore design →</Link></div></div></div>
        <div className="printing-hero__visual"><PrintingHeroShowcase pieces={heroPieces}/></div>
      </section>

      <section className="mt-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">Make it yours</p><h2 className="mt-3 font-serif text-4xl text-navy md:text-5xl">Made to fit your project.</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted md:text-base">
            Every print project is unique. We&apos;ll help you choose the right materials, dimensions and finishes for your
            business.
          </p>
        </div>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {considerations.map((item,i) => (
            <li key={item.title} className={"watch lift rounded-[1.5rem] border border-[#d7e4db] p-6 "+(i===0||i===5?"bg-[#e7eee4]":"bg-[#f7f4ec]")}>
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#dfe7da] text-[#255b39]">
                <span className="h-5 w-5">{item.icon}</span>
              </span>
              <h3 className="mt-4 font-serif text-xl text-navy">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
            </li>
          ))}
        </ul>
      </section>

      {prices.length > 0 ? (
        <section className="mt-20">
          <h2 className="font-serif text-3xl text-navy">Printing packages</h2>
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

      <section className="mt-14 md:mt-20"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">Our process</p><h2 className="mt-3 font-serif text-4xl text-navy md:text-5xl">From your files to finished print.</h2><ol className="mt-7 grid gap-4 md:grid-cols-3">{[["01","Choose your product.","Tell us the format, quantity and timing you have in mind."],["02","Approve the details.","Confirm artwork, materials, specifications and pricing before production."],["03","Ready for the next step.","We coordinate fulfillment and can arrange delivery separately if needed."]].map(([n,title,body])=><li key={n} className="rounded-[1.25rem] border border-[#d3ddcf] bg-white p-6"><span className="font-serif text-3xl text-[#255b39]">{n}</span><h3 className="mt-3 font-serif text-2xl text-[#173d2b]">{title}</h3><p className="mt-2 text-base leading-relaxed text-muted">{body}</p></li>)}</ol></section>
      <section className="mt-14 grid items-start gap-7 md:mt-20 md:grid-cols-[0.8fr_1.2fr] md:gap-12"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">Good to know</p><h2 className="mt-3 font-serif text-4xl text-navy">Common questions.</h2><p className="mt-3 text-lg text-muted">We'll help you find the right options, even if you're not sure what you need yet.</p></div><PrintingFaq/></section>

      <section id="quote" className="mt-14 grid scroll-mt-28 items-start gap-7 rounded-[1.75rem] border border-[#c8d6c5] bg-[#e7eee4] p-6 sm:p-8 md:mt-20 lg:grid-cols-[0.78fr_1.22fr] lg:gap-10">
        <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#255b39]">Let's get printing</p><h2 className="mt-3 font-serif text-4xl leading-tight text-[#173d2b] md:text-5xl">Tell us what you need.</h2><p className="mt-4 text-lg leading-relaxed text-muted">Choose your product if you know it, or tell us you're still deciding. We'll confirm the right specifications, pricing and timing for your project.</p><Link href="/delivery" className="btn-line mt-6">Explore Direct Mail Delivery →</Link></div>
        <div className="rounded-[1.25rem] bg-white p-5 sm:p-7"><QuoteForm key={params.product || "printing-quote"} variant="printing" sourcePath="/printing" defaultProduct={params.product || ""}/></div>
      </section>
    </main>
  );
}
