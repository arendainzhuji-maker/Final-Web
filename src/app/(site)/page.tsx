import type { Metadata } from "next";
import Link from "next/link";
import { ProjectGallery } from "@/components/community/ProjectGallery";
import { PriceList, ServiceCards } from "@/components/marketing";
import { TrackedLink } from "@/components/TrackedLink";
import { listContent } from "@/lib/content";
import { mediaPublicUrl } from "@/lib/media-url";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMeta({
  title: "Direct Mail Marketing & Fulfillment | Last Stop Mail",
  description:
    "Your last stop for direct mail. Consulting, design, printing and distribution in Edmonton, Calgary and surrounding Alberta communities.",
  path: "/",
});

export default async function HomePage() {
  const showcase = (await listContent("showcase", true));
  const trust = (await listContent("trust", true));
  const people = (await listContent("team", true));
  const prices = (await listContent("price", true));
  const serviceImages = Object.fromEntries(
    showcase
      .filter((item) => item.imagePath && item.meta.slot)
      .map((item) => [`/${item.meta.slot === "community" ? "community-projects" : item.meta.slot}`, mediaPublicUrl(item.imagePath!)]),
  );

  // Preserve the previous managed-campaign and community photos. Use the selected imagery for the four standalone services.
  serviceImages["/direct-mail"] = serviceImages["/direct-mail"] || serviceImages["/printing"] || "/images/print-product-spread.jpg";
  serviceImages["/community-projects"] = "/images/community-postcard-print-run.webp";
  serviceImages["/consulting"] = "/images/service-consulting.webp";
  serviceImages["/design"] = "/images/service-design.webp";
  serviceImages["/printing"] = "/images/service-printing.webp";
  serviceImages["/delivery"] = "/images/service-delivery.webp";

  return (
    <main className="home-page">
      <script
        dangerouslySetInnerHTML={{
          __html:
            "(function(){var v=window.visualViewport&&window.visualViewport.height||0;var h=Math.ceil(Math.max(window.innerHeight,v));document.documentElement.style.setProperty('--fold-vh',h+'px');})();",
        }}
      />
      <section className="home-hero hero-wash" aria-label="Introduction">
        <div className="home-hero__frame shell px-4">
          <div className="home-hero__content text-center">
            <p className="hero-eyebrow hero-line text-xs font-semibold uppercase tracking-[0.18em] text-[#255b39]">
              Direct mail marketing &amp; fulfillment · Alberta
            </p>
            <h1 className="hero-title font-serif text-[#202820]">
              <span className="hero-line">Your Last Stop</span>
              <span className="hero-line">For Everything</span>
              <span className="hero-line text-[#255b39]">Direct Mail.</span>
            </h1>
            <p className="hero-copy mx-auto max-w-2xl text-base leading-relaxed text-[#202820]/75 md:text-lg">
              From strategy and design to printing and delivery, we make reaching your customers simple.
            </p>
            <div className="hero-actions flex flex-col items-center justify-center gap-3 sm:flex-row">
              <TrackedLink href="/quote" event="quote_click" label="hero" className="btn group w-full gap-2 sm:w-auto">
                Get a Free Quote <span className="nudge" aria-hidden="true">→</span>
              </TrackedLink>
              <a href="#services" className="btn-line group w-full gap-2 sm:w-auto">
                Explore Our Services <span className="nudge" aria-hidden="true">→</span>
              </a>
            </div>
          </div>
          <a href="#home-next" className="home-hero__scroll" aria-label="Scroll to next section">
            <span className="home-hero__scroll-label">Scroll</span>
            <span className="home-hero__scroll-arrow" aria-hidden="true">↓</span>
          </a>
        </div>
      </section>

      <section id="home-next" className="home-trust scroll-mt-24 border-y border-[#ddd2bc] bg-[#f4f1ea]">
        <ul className="shell grid gap-4 px-4 py-6 text-sm text-[#202820] sm:grid-cols-3">
          <li>Individual services or complete campaigns</li>
          <li>Targeted neighbourhood distribution</li>
          <li>One partner, from strategy to doorstep</li>
        </ul>
      </section>

      <section id="services" className="shell scroll-mt-24 px-4 py-20">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-4xl leading-tight text-[#202820] md:text-5xl">Your Marketing. Made Simple.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#202820]/70 md:text-lg">
            Choose the individual service you need, or let us manage your entire direct mail campaign.
          </p>
        </div>
        <div className="mt-10">
          <ServiceCards images={serviceImages} />
          <p className="mt-3 text-right text-xs text-[#202820]/65">Service imagery is illustrative; community project photography shows our actual print runs.</p>
        </div>
      </section>

      <section className="border-y border-[#ddd2bc] bg-[#f7f4ec] pb-8 md:pb-10">
        <ProjectGallery showAllLink />
      </section>

      {prices.length > 0 ? (
        <section className="shell px-4 py-16">
          <h2 className="font-serif text-4xl text-[#202820]">Published starting points</h2>
          <div className="mt-6">
            <PriceList items={prices.map((item) => ({ title: item.title, amount: item.meta.amount || item.subtitle, body: item.body, inclusions: item.meta.inclusions || "" }))} />
          </div>
        </section>
      ) : null}

      {trust.length > 0 ? (
        <section className="shell px-4 pb-16">
          <h2 className="font-serif text-4xl text-[#202820]">From campaigns we have run</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {trust.map((item) => (
              <article key={item.id} className="rounded-[1.5rem] bg-[#dfe7da] p-6">
                {item.imagePath ? <img src={mediaPublicUrl(item.imagePath)} alt={item.title} className="mb-4 h-16 w-auto object-contain" loading="lazy" /> : null}
                <h3 className="font-serif text-2xl">{item.title}</h3>
                {item.body ? <p className="mt-3 text-sm leading-relaxed text-[#202820]/75">{item.body}</p> : null}
                {item.subtitle ? <p className="mt-3 text-sm text-[#255b39]">{item.subtitle}</p> : null}
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section className="home-team shell px-4">
        <p className="home-team-eyebrow watch text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#255b39]">
          The people behind Last Stop Mail
        </p>
        <h2 className="home-team-title watch font-serif text-4xl leading-tight text-[#202820] md:text-5xl">Meet Our Team.</h2>
        <p className="home-team-copy watch text-base leading-relaxed text-[#202820]/70">
          A growing Alberta team making direct mail simpler, from the first idea to the final delivery.
        </p>
        {people.length > 0 ? (
          <div className="mx-auto mt-10 grid max-w-5xl gap-4 text-left sm:grid-cols-2 md:grid-cols-3">
            {people.slice(0, 3).map((person) => (
              <article key={person.id} className="watch">
                {person.imagePath ? (
                  <img src={mediaPublicUrl(person.imagePath)} alt="" className="media-reveal mb-4 aspect-[4/5] w-full rounded-[1.25rem] object-cover" loading="lazy" />
                ) : null}
                <h3 className="font-serif text-2xl text-[#173d2b]">{person.title}</h3>
                <p className="text-sm text-[#255b39]">{person.meta.role || person.subtitle}</p>
              </article>
            ))}
          </div>
        ) : null}
        <Link href="/about" className="home-team-cta btn watch gap-2">
          Meet Our Team <span className="nudge" aria-hidden="true">→</span>
        </Link>
      </section>

      <section className="bg-[#ddd2bc]">
        <div className="shell grid items-center gap-8 px-4 py-16 md:grid-cols-[1.4fr_0.8fr]">
          <div>
            <h2 className="font-serif text-4xl text-[#202820]">A postcard the neighbourhood can open again.</h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#202820]/75">
              Shared community postcards introduce local businesses to nearby households. The same edition stays online, so a QR code opens the businesses from that card.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Link href="/local" className="btn">
              Explore Local Offers →
            </Link>
            <Link href="/community-projects" className="btn-line">
              See Our Community Projects
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
