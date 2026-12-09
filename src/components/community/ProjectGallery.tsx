import Link from "next/link";

/** Public portfolio showcase — presentation only; does not alter campaign records. */
export const PORTFOLIO_SHOWCASE = [
  {
    city: "Calgary",
    neighbourhoods: "Upper Mount Royal, Elbow Park & Britannia",
  },
  {
    city: "Edmonton",
    neighbourhoods: "Rosenthal, Secord & Webber Greens",
  },
  {
    city: "Edmonton",
    neighbourhoods: "Edgemont, The Hamptons & Grandview",
  },
  {
    city: "St. Albert",
    neighbourhoods: "Erin Ridge, Deer Ridge & Oakmont",
  },
] as const;

export function ProjectGallery({
  heading = true,
  showAllLink = false,
}: {
  heading?: boolean;
  projects?: unknown;
  showAllLink?: boolean;
}) {
  return (
    <section className="cp-gallery shell px-4 py-14 md:py-16">
      {heading ? (
        <div className="cp-gallery-intro mx-auto max-w-3xl text-center md:mx-0 md:max-w-2xl md:text-left">
          <h2 className="cp-gallery-heading watch font-serif text-3xl leading-tight text-[#173d2b] md:text-[2.75rem]">
            Real Projects. Real Communities.
          </h2>
          <p className="cp-gallery-sub watch mt-3 text-base leading-relaxed text-[#202820]/65">
            Connecting local businesses with the communities they serve.
          </p>
        </div>
      ) : null}

      <ul className={`cp-portfolio ${heading ? "mt-9" : ""}`}>
        {PORTFOLIO_SHOWCASE.map((project, index) => (
          <li
            key={`${project.city}-${project.neighbourhoods}`}
            className="cp-portfolio-card watch"
            style={{ ["--cp-stagger" as string]: `${index * 70}ms` }}
          >
            <h3 className="cp-portfolio-title font-serif">{project.city}</h3>
            <p className="cp-portfolio-place">{project.neighbourhoods}</p>
            <p className="cp-portfolio-soon">Coming Soon</p>
          </li>
        ))}
      </ul>

      {showAllLink ? (
        <div className="cp-gallery-more mt-6">
          <Link href="/community-projects" className="cp-gallery-more-link inline-flex min-h-11 items-center text-sm font-semibold text-[#255b39]">
            See Our Community Projects <span className="cp-gallery-more-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      ) : null}
    </section>
  );
}
