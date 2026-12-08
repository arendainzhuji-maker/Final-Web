import Link from "next/link";
import { TrackedLink } from "./TrackedLink";

export function Crumbs({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, index) => (
          <li key={item.name} className="flex items-center gap-2">
            {index > 0 ? <span aria-hidden="true">/</span> : null}
            {item.href ? (
              <Link href={item.href} className="hover:text-blue">
                {item.name}
              </Link>
            ) : (
              <span className="text-navy">{item.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageIntro({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <header className="max-w-3xl">
      {eyebrow ? <p className="hero-line text-xs font-semibold uppercase tracking-[0.18em] text-blue">{eyebrow}</p> : null}
      <h1 className="hero-line mt-4 font-serif text-4xl leading-[1.05] tracking-tight text-navy sm:text-5xl md:text-6xl">{title}</h1>
      <div className="hero-copy mt-5 max-w-2xl space-y-4 text-base leading-relaxed text-muted md:text-lg">{children}</div>
    </header>
  );
}

export function Steps({ items }: { items: string[] }) {
  return (
    <ol className="grid gap-4 sm:grid-cols-2">
      {items.map((item, index) => (
        <li key={item} className="rounded-3xl border border-[#d7e4db] bg-white p-6 shadow-card">
          <p className="font-serif text-3xl text-blue">{index + 1}</p>
          <p className="mt-3 text-base leading-relaxed text-navy">{item}</p>
        </li>
      ))}
    </ol>
  );
}

export function Process({ steps }: { steps: string[] }) {
  return (
    <ol className="grid gap-3 md:grid-cols-4">
      {steps.map((step, index) => (
        <li key={step} className="flex items-center gap-4 rounded-[1.5rem] bg-[#dfe7da] px-5 py-6 md:block">
          <p className="font-serif text-sm tracking-[0.16em] text-[#255b39]">0{index + 1}</p>
          <p className="font-serif text-2xl text-navy md:mt-3">{step}</p>
        </li>
      ))}
    </ol>
  );
}

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-[#d7e4db] overflow-hidden rounded-3xl border border-[#d7e4db] bg-white">
      {items.map((item) => (
        <details key={item.q} className="group px-5 py-4">
          <summary className="cursor-pointer text-base font-medium text-navy">{item.q}</summary>
          <div className="faq-panel">
            <div>
              <p className="max-w-2xl pb-1 pt-3 text-sm leading-relaxed text-muted">{item.a}</p>
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}

export function QuoteBand({
  title = "Tell us about the project.",
  body = "Tell us what you need. Delivery dates and final pricing are confirmed with your quote.",
  href = "/quote",
  label = "Get a Quote",
}: {
  title?: string;
  body?: string;
  href?: string;
  label?: string;
}) {
  return (
    <section className="rounded-[2rem] bg-[#255b39] px-6 py-10 text-white sm:px-10">
      <h2 className="max-w-xl font-serif text-3xl leading-tight sm:text-4xl">{title}</h2>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/80">{body}</p>
      <TrackedLink href={href} event="quote_click" label={href} source="advertiser" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-[#255b39]">
        {label}
        <span className="nudge" aria-hidden="true">→</span>
      </TrackedLink>
    </section>
  );
}

const cards = [
  {
    href: "/direct-mail",
    index: "01",
    title: "Full-Service Direct Mail",
    body: "One team for the plan, the piece, the print run, and the drop.",
    className: "bg-[#255b39] text-white",
    hover: "hover:bg-[#173d2b]",
    muted: "text-white/75",
    arrow: "text-white",
  },
  {
    href: "/printing",
    index: "02",
    title: "Printing & Design",
    body: "Flyers, postcards, door hangers, and cards that look like your business.",
    className: "bg-[#f4f1ea] text-[#202820]",
    hover: "hover:bg-white",
    muted: "text-[#202820]/70",
    arrow: "text-[#255b39]",
  },
  {
    href: "/delivery",
    index: "03",
    title: "Flyer & Direct Mail Delivery",
    body: "Neighbourhood Mail or a walking route, chosen for the streets you want.",
    className: "bg-[#dfe7da] text-[#202820]",
    hover: "hover:bg-[#f4f1ea]",
    muted: "text-[#202820]/70",
    arrow: "text-[#173d2b]",
  },
  {
    href: "/community-projects",
    index: "04",
    title: "Local Business Awareness Projects",
    body: "Share a community postcard with other independent businesses.",
    className: "bg-[#173d2b] text-white",
    hover: "hover:bg-[#255b39]",
    muted: "text-white/75",
    arrow: "text-white",
  },
];

export function ServiceCards({ images = {} }: { images?: Record<string, string> }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {cards.map((card) => (
        <Link key={card.href} href={card.href} className={`lift watch group flex min-h-[18rem] flex-col overflow-hidden rounded-[1.75rem] p-7 ${card.className} ${card.hover}`}>
          {images[card.href] ? <img src={images[card.href]} alt="" className="drift mb-6 h-36 w-full rounded-2xl object-cover" /> : null}
          <p className={`font-serif text-sm tracking-[0.16em] ${card.muted}`}>{card.index}</p>
          <h3 className="mt-3 font-serif text-3xl leading-tight">{card.title}</h3>
          <p className={`mt-3 flex-1 text-base leading-relaxed ${card.muted}`}>{card.body}</p>
          <span className={`mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold ${card.arrow}`}>
            Learn more
            <span className="nudge" aria-hidden="true">→</span>
          </span>
        </Link>
      ))}
    </div>
  );
}

export function PriceList({
  items,
}: {
  items: { title: string; amount: string; body: string; inclusions: string }[];
}) {
  if (items.length === 0) return null;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {items.map((item) => (
        <article key={item.title} className="watch lift rounded-[1.5rem] bg-[#ddd2bc]/50 p-6">
          <h3 className="font-serif text-2xl text-navy">{item.title}</h3>
          {item.amount ? <p className="mt-2 text-lg font-semibold text-[#255b39]">{item.amount}</p> : null}
          {item.body ? <p className="mt-3 text-sm leading-relaxed text-navy">{item.body}</p> : null}
          {item.inclusions ? <p className="mt-3 text-sm leading-relaxed text-muted">{item.inclusions}</p> : null}
        </article>
      ))}
    </div>
  );
}
