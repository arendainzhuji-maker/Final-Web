import type { Metadata } from "next";
import Link from "next/link";
import { Crumbs } from "@/components/marketing";
import { JsonLd } from "@/components/JsonLd";
import { TrackedLink } from "@/components/TrackedLink";
import { site } from "@/lib/config";
import { listContent } from "@/lib/content";
import { listCommunities } from "@/lib/db";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMeta({
  title: "About Last Stop Mail | Edmonton Direct Mail",
  description:
    "Last Stop Mail is an Edmonton-based direct mail marketing company serving Edmonton, Calgary, and surrounding Alberta communities.",
  path: "/about",
});

export default async function AboutPage() {
  const people = (await listContent("team", true));
  const founder = people.filter((person) => person.meta.group === "founder");
  const team = people.filter((person) => person.meta.group !== "founder");
  const communities = (await listCommunities(true));

  return (
    <main>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <section className="shell px-4 py-12 md:py-16">
        <Crumbs items={[{ name: "Home", href: "/" }, { name: "About" }]} />
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.18em] text-[#255b39]">Edmonton, Alberta</p>
        <h1 className="hero-line mt-4 max-w-4xl font-serif text-4xl leading-[1.05] text-navy sm:text-6xl">One partner. From strategy to doorstep.</h1>
        <p className="hero-copy mt-5 max-w-2xl text-lg leading-relaxed text-muted">
          We&apos;re an Edmonton-based direct mail marketing and fulfillment company built around a simple idea: reaching customers through print should be straightforward, whether you need one service or an entire campaign.
        </p>
      </section>

      <section className="bg-[#173d2b] text-white">
        <div className="shell grid gap-10 px-4 py-16 md:grid-cols-2">
          <div>
            <h2 className="font-serif text-3xl">Our story</h2>
            <p className="mt-4 text-sm leading-relaxed text-white/80">
              Last Stop Mail started as a practical answer for businesses that wanted to reach the households around them without assembling a printer, a designer, and a delivery plan on their own. The work is still that: plan the area, design the piece, print it, and coordinate the drop.
            </p>
          </div>
          <div>
            <h2 className="font-serif text-3xl">Our mission</h2>
            <p className="mt-4 text-sm leading-relaxed text-white/80">
              Make direct mail accessible through flexible consulting, design, printing and distribution services. We coordinate production and delivery with partners as appropriate, while our signature community projects help neighbours discover local businesses.
            </p>
          </div>
        </div>
      </section>

      <section className="shell px-4 py-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#255b39]">The people behind Last Stop Mail</p>
          <h2 className="mt-3 font-serif text-4xl leading-tight text-[#173d2b] md:text-5xl">Meet Our Team.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#202820]/75">
            We&apos;re a growing team passionate about helping local businesses connect with their communities and grow through meaningful local marketing.
          </p>
        </div>

        {founder.length > 0 ? (
          <div className="mt-12 space-y-10">
            {founder.map((person) => (
              <article key={person.id} className="grid gap-8 md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] md:items-center">
                {person.imagePath ? (
                  <img
                    src={`/api/media/${encodeURIComponent(person.imagePath)}`}
                    alt={person.title}
                    className="media-reveal aspect-[4/5] w-full rounded-[1.25rem] object-cover shadow-[0_18px_40px_rgba(23,61,43,0.12)]"
                  />
                ) : (
                  <div className="aspect-[4/5] rounded-[1.25rem] bg-[#e7eee4]" aria-hidden="true" />
                )}
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[#255b39]">Meet the founder</p>
                  <h3 className="mt-2 font-serif text-3xl text-[#202820] md:text-4xl">{person.title}</h3>
                  <p className="mt-1 text-sm font-medium text-[#255b39]">{person.meta.role || person.subtitle}</p>
                  {person.body ? <p className="mt-4 max-w-xl text-base leading-relaxed text-[#202820]/80">{person.body}</p> : null}
                  {person.meta.social ? (
                    <a className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-[#255b39]" href={person.meta.social} rel="noreferrer" target="_blank">
                      Professional profile
                    </a>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        ) : null}

        {team.length > 0 ? (
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((person) => (
              <article key={person.id}>
                {person.imagePath ? (
                  <img
                    src={`/api/media/${encodeURIComponent(person.imagePath)}`}
                    alt=""
                    className="media-reveal aspect-[4/5] w-full rounded-[1.25rem] object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="aspect-[4/5] rounded-[1.25rem] bg-[#e7eee4]" aria-hidden="true" />
                )}
                <h3 className="mt-4 font-serif text-2xl text-[#173d2b]">{person.title}</h3>
                <p className="text-sm text-[#255b39]">{person.meta.role || person.subtitle}</p>
                {person.body ? <p className="mt-2 text-sm leading-relaxed text-[#202820]/70">{person.body}</p> : null}
                {person.meta.social ? (
                  <a className="mt-3 inline-flex min-h-10 items-center text-sm text-[#255b39]" href={person.meta.social} rel="noreferrer" target="_blank">
                    Professional profile
                  </a>
                ) : null}
              </article>
            ))}
          </div>
        ) : null}

        {people.length === 0 ? (
          <p className="mx-auto mt-10 max-w-xl rounded-[1.25rem] bg-[#e7eee4] px-5 py-6 text-center text-sm leading-relaxed text-[#202820]/75">
            Team profiles will appear here once they are published from the administration dashboard.
          </p>
        ) : null}

        <div className="mt-14 rounded-[1.25rem] bg-[#173d2b] px-6 py-10 text-center text-white md:px-10">
          <p className="font-serif text-3xl md:text-4xl">Together, We Grow Locally.</p>
          <p className="mt-3 text-sm text-white/80">Proudly serving Edmonton &amp; Calgary. Alberta focused.</p>
        </div>
      </section>

      <section className="bg-[#ddd2bc]">
        <div className="shell px-4 py-16">
          <h2 className="font-serif text-4xl text-navy">Our communities</h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-navy/80">
            The company is based in Edmonton. Campaigns are planned for Edmonton, Calgary, and surrounding communities, including St. Albert. Walking routes are confirmed for the campaign. Canada Post Neighbourhood Mail covers eligible postal routes.
          </p>
          {communities.length > 0 ? (
            <ul className="mt-8 flex flex-wrap gap-2">
              {communities.map((community) => (
                <li key={community.id}>
                  <Link href={`/local/${community.slug}`} className="inline-flex min-h-11 items-center rounded-full bg-white px-4 text-sm text-navy">
                    {community.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
          <p className="mt-8 text-sm">
            <TrackedLink href={`mailto:${site.inquiriesEmail}`} event="contact_click" label="email-about" className="text-[#173d2b]">
              {site.inquiriesEmail}
            </TrackedLink>
            <span> · </span>
            <TrackedLink href={`tel:${site.phoneTel}`} event="contact_click" label="phone-about" className="text-[#173d2b]">
              {site.phoneDisplay}
            </TrackedLink>
          </p>
          <Link href="/quote" className="btn mt-6">
            Get a Free Quote
          </Link>
        </div>
      </section>
    </main>
  );
}
