import Link from "next/link";
import { SurfaceSocietyGallery } from "@/components/local/SurfaceSocietyGallery";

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
      <SurfaceSocietyGallery />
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
