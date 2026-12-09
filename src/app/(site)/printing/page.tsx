import type { Metadata } from "next";
import Link from "next/link";
import { DesignArtworkShowcase } from "@/components/printing/DesignArtworkShowcase";
import { PrintingFaq } from "@/components/printing/PrintingFaq";
import { PrintingHeroShowcase } from "@/components/printing/PrintingHeroShowcase";
import { Crumbs, PriceList } from "@/components/marketing";
import { JsonLd } from "@/components/JsonLd";
import { QuoteForm } from "@/components/QuoteForm";
import { TrackView } from "@/components/TrackView";
import { TrackedLink } from "@/components/TrackedLink";
import { listContent } from "@/lib/content";
import { designAdMap, heroPieceMap, mergePrintingProducts } from "@/lib/printing-products";
import { mediaPublicUrl } from "@/lib/media-url";
import { breadcrumbJsonLd, pageMeta, serviceJsonLd } from "@/lib/seo";

const title = "Printing & Graphic Design Edmonton & Calgary | Last Stop Mail";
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
  const designPieces = designAdMap(showcases);

  return (
    <main className="printing-page shell px-4 py-12 md:py-16">
      <TrackView type="service_view" label="/printing" audience="advertiser" />
      <JsonLd
        data={[
          serviceJsonLd({ name: "Printing and graphic design", description, path: "/printing" }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Printing", path: "/printing" },
          ]),
        ]}
      />
      <Crumbs items={[{ name: "Home", href: "/" }, { name: "Printing & design" }]} />

      <section className="printing-hero mt-8 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 xl:gap-16">
        <div className="printing-hero__copy">
          <p className="printing-hero__eyebrow text-xs font-semibold uppercase tracking-[0.18em] text-blue">
            Printing &amp; Design · Edmonton &amp; Calgary
          </p>
          <h1 className="printing-hero__title mt-4 font-serif text-4xl leading-[1.08] tracking-tight text-navy sm:text-5xl md:text-6xl">
            Make a Lasting
            <br />
            <span className="text-[#255b39]">First Impression.</span>
          </h1>
          <p className="printing-hero__lead mt-5 max-w-xl text-base font-medium leading-relaxed text-navy md:text-lg">
            Professionally designed. Beautifully printed. Made for your business.
          </p>
          <p className="printing-hero__body mt-3 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            From postcards and flyers to business cards and door hangers, we bring your ideas to life with professional
            design and quality printing.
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
          <PrintingHeroShowcase pieces={heroPieces} />
        </div>
      </section>

      <section id="products" className="mt-20 scroll-mt-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-serif text-3xl text-[#255b39] md:text-4xl">Find the Right Print for Your Business.</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted md:text-base">
            Designed around your brand, your audience and your goals.
          </p>
        </div>
        <div className="pr-product-grid mt-8">
          {products.map((product) => {
            const src = product.imagePath ? mediaPublicUrl(product.imagePath) : product.publicSrc || null;
            return (
              <article key={product.name} className="pr-product-card watch lift group flex flex-col overflow-hidden rounded-[1.75rem] bg-white">
                {src ? (
                  <div className="pr-product-media">
                    <img src={src} alt={product.imageAlt || product.name} className="h-full w-full object-cover" loading="lazy" />
                  </div>
                ) : null}
                <div className={`flex flex-1 flex-col p-5 ${src ? "" : "pt-6"}`}>
                  <h3 className="font-serif text-2xl text-navy">{product.name}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{product.body}</p>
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

      <section className="pr-nodesign watch mt-20 overflow-visible rounded-[2rem] bg-[#255b39] px-6 py-10 text-[#f4f1ea] sm:px-10 sm:py-12 lg:px-12 lg:py-14">
        <div className="pr-nodesign-grid">
          <header className="pr-nodesign-copy">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f4f1ea]/65">From Concept to Print</p>
            <h2 className="mt-3 font-serif text-3xl leading-tight sm:text-4xl lg:text-[2.75rem]">No Design? No Problem.</h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#f4f1ea]/82 md:text-base">
              We create professional marketing materials that represent your business and communicate your message.
            </p>
          </header>

          <div className="pr-nodesign-stage-wrap">
            <DesignArtworkShowcase pieces={designPieces} />
          </div>

          <div className="pr-nodesign-actions">
            <ul className="max-w-xl">
              <li className="flex gap-4 py-5">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center text-[#f4f1ea]" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-6 w-6">
                    <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z" />
                    <path d="m13.5 6.5 3 3" />
                  </svg>
                </span>
                <div>
                  <p className="font-semibold text-[#f4f1ea]">Professional Graphic Design</p>
                  <p className="mt-1 text-sm leading-relaxed text-[#f4f1ea]/75">
                    Custom marketing materials designed around your business and brand.
                  </p>
                </div>
              </li>
              <li className="border-t border-[#f4f1ea]/20" aria-hidden="true" />
              <li className="flex gap-4 py-5">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center text-[#f4f1ea]" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-6 w-6">
                    <path d="M7 3.5h7l3 3V20a1.5 1.5 0 0 1-1.5 1.5h-8.5A1.5 1.5 0 0 1 5.5 20V5A1.5 1.5 0 0 1 7 3.5Z" />
                    <path d="M14 3.5V7h3.5" />
                    <path d="m9 14 2 2 4-4" />
                  </svg>
                </span>
                <div>
                  <p className="font-semibold text-[#f4f1ea]">Already Have Your Own Artwork?</p>
                  <p className="mt-1 text-sm leading-relaxed text-[#f4f1ea]/75">
                    We&apos;ll review your existing artwork and prepare it for professional printing.
                  </p>
                </div>
              </li>
            </ul>
            <TrackedLink
              href="#quote"
              event="quote_click"
              label="printing-design"
              className="group mt-2 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#f4f1ea] px-6 text-sm font-semibold text-[#255b39] transition-[transform,box-shadow] duration-200 hover:shadow-[0_10px_24px_rgba(23,61,43,0.18)]"
            >
              Let&apos;s Discuss Your Project
              <span className="nudge" aria-hidden="true">
                →
              </span>
            </TrackedLink>
          </div>
        </div>
      </section>

      <section className="mt-20">
        <div className="max-w-2xl">
          <h2 className="font-serif text-3xl text-navy md:text-4xl">Made to Fit Your Project.</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted md:text-base">
            Every print project is unique. We&apos;ll help you choose the right materials, dimensions and finishes for your
            business.
          </p>
        </div>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {considerations.map((item) => (
            <li key={item.title} className="watch lift rounded-[1.5rem] border border-[#d7e4db] bg-white px-5 py-5">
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

      <section className="mt-20">
        <h2 className="font-serif text-3xl text-navy md:text-4xl">Frequently Asked Questions</h2>
        <div className="mt-6 watch">
          <PrintingFaq />
        </div>
      </section>

      <section id="quote" className="mt-20 scroll-mt-24">
        <h2 className="font-serif text-3xl text-navy md:text-4xl">Request a printing quote</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted md:text-base">
          Name the product if you know it. Choose Not Sure Yet anywhere you are still deciding. Inquiries go to{" "}
          <a className="font-medium text-[#255b39]" href="mailto:info@laststopmail.com">
            info@laststopmail.com
          </a>
          .
        </p>
        <div className="watch mt-6 max-w-3xl rounded-[1.75rem] bg-white p-5 sm:p-7">
          <QuoteForm
            key={params.product || "printing-quote"}
            variant="printing"
            sourcePath="/printing"
            defaultProduct={params.product || ""}
          />
        </div>
      </section>
    </main>
  );
}
