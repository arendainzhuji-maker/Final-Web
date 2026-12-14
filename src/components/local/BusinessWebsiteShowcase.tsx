import { BusinessWebsiteGallery } from "@/components/local/BusinessWebsiteGallery";
import { getBusinessWebsiteMedia } from "@/lib/business-website-media";

/** Displays official website photos or a user-supplied listing image. */
export function BusinessWebsiteShowcase({
  id, name, preview = false,
}: { id: string; name: string; preview?: boolean }) {
  const media = getBusinessWebsiteMedia(id);
  const provided = media?.photoSource === "provided";
  if (!media || id === "2ab899ff-9840-407a-8a17-ed603cef4e33") return null;
  return (
    <section className="bp-section ss-showcase watch business-site-showcase" aria-label={`Explore ${name}`}>
      <div className="ss-showcase-heading">
        <p className="ss-eyebrow">Last Stop Mail · Local business spotlight</p>
        <h2 className="bp-section-title font-serif">{provided ? "A closer look." : media.photos.length ? "Discover more of their work." : "Discover more from this business."}</h2>
        <p className="bp-copy">
          {media.photos.length
            ? provided ? "A featured photograph provided for this local listing. Visit the business to learn more." : `Images featured on ${name}'s linked website. Visit the business for current services and more details.`
            : `Visit ${name}'s linked page to explore recent work, services and updates.`}
        </p>
      </div>
      {media.photos.length ? (
        <BusinessWebsiteGallery photos={media.photos} businessName={name} website={media.website} />
      ) : (
        <div className="business-site-empty">
          <span aria-hidden="true">✦</span>
          <p>Photos can be added once the business provides artwork suitable for this page.</p>
        </div>
      )}
      <div className="ss-showcase-links">
        <a href={`/go/${id}${preview ? "?preview=1" : ""}`} target="_blank" rel="noopener noreferrer"
          className="btn-line">Explore {name}'s website <span aria-hidden="true">↗</span></a>
      </div>
      {media.photos.length ? <p className="ss-photo-credit">{provided ? "Photo supplied for this listing." : `Photo source: ${name}\'s website. Availability and offerings may change.`}</p> : null}
    </section>
  );
}
