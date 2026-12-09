import Link from "next/link";
import type { BoundEditionCover } from "@/lib/edition-covers";

/**
 * Original cream postcard covers (edition-cover-*).
 * No landscape illustrations or green header strips.
 */
export function EditionCoverGrid({ covers }: { covers: BoundEditionCover[] }) {
  return (
    <ul className="edition-cover-grid">
      {covers.map((cover) => {
        const coming = cover.status === "coming-soon" || !cover.href;
        const places = cover.featuredNeighbourhoods.length
          ? cover.featuredNeighbourhoods
          : cover.neighbourhoods;

        const face = (
          <article className={`edition-cover edition-cover-${cover.theme}`}>
            <div className="edition-cover-brand">
              <span className="edition-cover-mark" aria-hidden="true">
                LSM
              </span>
              <span>Last Stop Mail</span>
            </div>
            <span className="edition-cover-stamp" aria-hidden="true">
              <strong>SOON</strong>
            </span>
            <p className="edition-cover-eyebrow">Proudly serving</p>
            <h2 className="edition-cover-title">{cover.title}</h2>
            <div className="edition-cover-scene">
              {cover.coverImage ? (
                <img src={cover.coverImage} alt="" className="edition-cover-photo" loading="lazy" />
              ) : null}
            </div>
            <div className="edition-cover-places">
              <p>Neighbourhoods</p>
              {places.length > 0 ? (
                <ul>
                  {places.map((place) => (
                    <li key={place}>{place}</li>
                  ))}
                </ul>
              ) : (
                <p className="edition-cover-soon">Neighbourhoods to be announced.</p>
              )}
            </div>
            <p className="edition-cover-footer">{coming ? "Coming Soon" : "Explore Local Offers →"}</p>
          </article>
        );

        return (
          <li key={cover.id}>
            {cover.href && !coming ? (
              <Link href={cover.href} className="edition-cover-link" aria-label={`Explore local offers in ${cover.title}`}>
                {face}
              </Link>
            ) : (
              <div className="edition-cover-link is-soon" aria-label={`${cover.title} coming soon`}>
                {face}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
