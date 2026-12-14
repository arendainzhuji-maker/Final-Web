import Link from "next/link";
import type { BoundEditionCover, EditionCoverTheme } from "@/lib/edition-covers";

function Landscape({ theme }: { theme: EditionCoverTheme }) {
  if (theme === "calgary") {
    return (
      <svg className="edition-land-art" viewBox="0 0 420 280" aria-hidden="true">
        <rect width="420" height="280" fill="#e8efe4" />
        <circle cx="318" cy="78" r="42" fill="#f0e2b8" />
        <path fill="#9fba9a" d="M0 168c54-28 98-36 148-22 52 14 78 8 128 18 46 10 78-8 144 10v106H0z" />
        <rect x="86" y="126" width="42" height="92" fill="#255b39" />
        <rect x="140" y="104" width="36" height="114" fill="#1f4a30" />
        <rect x="188" y="118" width="48" height="100" fill="#2f6541" />
        <rect x="248" y="96" width="34" height="122" fill="#173d2b" />
      </svg>
    );
  }
  if (theme === "st-albert") {
    return (
      <svg className="edition-land-art" viewBox="0 0 420 280" aria-hidden="true">
        <rect width="420" height="280" fill="#eef3e8" />
        <circle cx="300" cy="72" r="40" fill="#f1e4b5" />
        <path fill="#b7cbb0" d="M0 170c48-30 92-40 146-28 58 12 84 4 136 16s86-4 138 18v104H0z" />
        <path fill="#d8c3a0" d="M68 214h286v40H68z" />
        <path fill="#f4efe4" d="M96 214 118 168h46l22 46zm86 0 22-52h50l24 52zm102 0 20-46h44l22 46z" />
        <path fill="#255b39" d="M96 214 118 168h46l22 46zm86 0 22-52h50l24 52zm102 0 20-46h44l22 46z" opacity=".18" />
        <path fill="#255b39" d="M118 168h46l-23-28zm108-6h50l-25-34zm122 12h44l-22-26z" />
      </svg>
    );
  }
  if (theme === "glastonbury") {
    return (
      <svg className="edition-land-art" viewBox="0 0 420 280" aria-hidden="true">
        <rect width="420" height="280" fill="#ebe6db" />
        <circle cx="292" cy="76" r="38" fill="#efe0b0" />
        <path fill="#a9c0a4" d="M0 176c60-34 110-42 168-26 54 14 80 0 130 12 48 12 70-6 122 16v102H0z" />
        <path fill="#d3bf9c" d="M74 214h278v42H74z" />
        <path fill="#f7f2e8" d="M104 214 128 164h52l24 50zm96 0 24-56h54l26 56zm108 0 22-48h48l24 48z" />
        <path fill="#255b39" d="M128 164h52l-26-30zm120-8h54l-27-36zm128 14h48l-24-28z" />
      </svg>
    );
  }
  return (
    <svg className="edition-land-art" viewBox="0 0 420 280" aria-hidden="true">
      <rect width="420" height="280" fill="#e7eee4" />
      <circle cx="306" cy="74" r="44" fill="#f2e6b8" />
      <path fill="#b4c8ae" d="M0 168c52-32 96-44 152-30 58 14 86 6 138 18 50 12 74-8 130 14v110H0z" />
      <path fill="#d9c5a4" d="M70 216h288v40H70z" />
      <path fill="#f6f1e6" d="M98 216 122 166h50l24 50zm94 0 24-54h52l26 54zm104 0 22-46h46l24 46z" />
      <path fill="#255b39" d="M122 166h50l-25-28zm118-6h52l-26-34zm124 14h46l-23-26z" />
    </svg>
  );
}

function placesLine(places: string[]) {
  if (places.length === 0) return "New communities coming soon.";
  if (places.length === 1) return places[0];
  if (places.length === 2) return `${places[0]} & ${places[1]}`;
  return `${places.slice(0, -1).join(", ")} & ${places[places.length - 1]}`;
}

function CoverFace({ cover }: { cover: BoundEditionCover }) {
  const coming = cover.status === "coming-soon" || !cover.href;
  return (
    <article className={`edition-land edition-land-${cover.theme}`}>
      <header className="edition-land-bar">
        <span className="edition-land-brand"><span className="edition-land-brand-mark" aria-hidden="true">M</span> Last Stop Mail</span>
        <span className="edition-land-edition">{cover.editionLabel || "Community Edition"}</span>
      </header>
      <div className="edition-land-body">
        <div className="edition-land-copy">
          <p className="edition-land-eyebrow">Proudly serving</p>
          <h2 className="edition-land-title">{cover.title}</h2>
          <p className="edition-land-places">{placesLine(cover.featuredNeighbourhoods)}</p>
          <span className={`edition-land-cta ${coming ? "is-soon" : ""}`}>
            {coming ? "Coming Soon" : "Explore Local Offers →"}
          </span>
        </div>
        <div className="edition-land-visual">
          {cover.coverImage ? <img src={cover.coverImage} alt="" /> : <Landscape theme={cover.theme} />}
        </div>
      </div>
    </article>
  );
}

export function EditionCoverGrid({ covers }: { covers: BoundEditionCover[] }) {
  return (
    <ul className="edition-land-stack">
      {covers.map((cover) => (
        <li key={cover.id} className="watch">
          {/* Coming Soon rows stay non-navigable even if a href exists */}
          {cover.href && cover.status !== "coming-soon" ? (
            <Link href={cover.href} className="edition-land-link" aria-label={`Explore local offers in ${cover.title}`}>
              <CoverFace cover={cover} />
            </Link>
          ) : (
            <div className="edition-land-link is-soon" aria-label={`${cover.title} coming soon`}>
              <CoverFace cover={{ ...cover, href: null, status: "coming-soon" }} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
