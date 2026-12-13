import Link from "next/link";

const gallery = [
  {
    src: "https://surfacesociety.ca/assets/img/photos/hero.jpg",
    alt: "Glossy charcoal marble metallic epoxy floor with reflections of windows, installed by Surface Society",
    caption: "Metallic · Charcoal marble",
  },
  {
    src: "https://surfacesociety.ca/assets/img/photos/gallery-01.jpg",
    alt: "Garage epoxy coating with a durable decorative flake finish by Surface Society",
    caption: "Garage · Flake finish",
  },
  {
    src: "https://surfacesociety.ca/assets/img/photos/gallery-03.jpg",
    alt: "Surface Society's epoxy floor finish inside an open commercial shop bay",
    caption: "Commercial · Shop bay",
  },
] as const;

/**
 * Real Surface Society project photography, linked to the company's own site.
 * Do not substitute unrelated stock images or invent portfolio results.
 */
export function SurfaceSocietyShowcase({ offerHref }: { offerHref?: string }) {
  return (
    <section className="bp-section ss-showcase watch" aria-labelledby="ss-project-heading">
      <div className="ss-showcase-heading">
        <p className="ss-eyebrow">Surface Society · Featured projects</p>
        <h2 className="bp-section-title font-serif" id="ss-project-heading">See the finish up close.</h2>
        <p className="bp-copy">
          From distinctive metallic finishes to hardworking garage and commercial floors,
          explore actual projects featured in Surface Society&apos;s portfolio.
        </p>
      </div>
      <div className="ss-gallery">
        {gallery.map((photo, index) => (
          <figure className={index === 0 ? "ss-gallery-card is-feature" : "ss-gallery-card"} key={photo.src}>
            <img
              src={photo.src}
              alt={photo.alt}
              width={960}
              height={720}
              loading="lazy"
              decoding="async"
              referrerPolicy="strict-origin-when-cross-origin"
            />
            <figcaption>{photo.caption}</figcaption>
          </figure>
        ))}
      </div>
      <div className="ss-services-overview">
        <span>Metallic epoxy floors</span>
        <span>Garage floor coatings</span>
        <span>Commercial epoxy &amp; polyaspartic systems</span>
      </div>
      <div className="ss-showcase-links">
        {offerHref ? <Link href={offerHref} className="btn">View $200 Off Offer <span aria-hidden="true">→</span></Link> : null}
        <a className="btn-line" href="https://surfacesociety.ca/#gallery" target="_blank" rel="noopener noreferrer">
          Explore more completed projects <span aria-hidden="true">↗</span>
        </a>
      </div>
      <p className="ss-photo-credit">Project photos: Surface Society Epoxy Coatings.</p>
    </section>
  );
}
