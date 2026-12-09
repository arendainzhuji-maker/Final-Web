import { AD_SIZES, responsiveSources } from "@/lib/image-sources";
import { formatDate } from "@/lib/format";
import type { PublicAd } from "@/lib/types";
import { OfferCode } from "./OfferCode";

export function AdCard({
  ad,
  campaignId,
  preview,
  priority = false,
  lead = false,
}: {
  ad: PublicAd;
  campaignId: string;
  preview?: boolean;
  priority?: boolean;
  lead?: boolean;
}) {
  const href = preview ? `/go/${ad.id}?preview=1` : `/go/${ad.id}`;
  const source = ad.imagePath.startsWith("/") && !ad.imagePath.startsWith("/api/")
    ? ad.imagePath
    : `/api/media/${encodeURIComponent(ad.imagePath)}`;
  const label = `Visit ${ad.name}`;
  const ratio = ad.imageWidth && ad.imageHeight ? `${ad.imageWidth} / ${ad.imageHeight}` : undefined;
  const exclusive =
    ad.exclusiveKind === "edition" && ad.offerTerms
      ? "This offer was written for this edition."
      : ad.exclusiveKind === "resident" && ad.offerTerms
        ? "The business limits this offer to residents. Last Stop Mail does not check an address."
        : "";

  return (
    <article className="ad-card min-w-0">
      <a href={href} className="ad-link">
        {ad.imageMime === "application/pdf" ? (
          <div className="relative bg-white" style={ratio ? { aspectRatio: ratio } : { aspectRatio: "4 / 5" }}>
            <object
              data={`${source}#toolbar=0&navpanes=0&scrollbar=0&view=Fit`}
              type="application/pdf"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <span className="sr-only">{label}</span>
            </object>
          </div>
        ) : ad.imageMime === "image/svg+xml" ? (
          <img
            src={source}
            alt=""
            width={ad.imageWidth || undefined}
            height={ad.imageHeight || undefined}
            className="block h-auto w-full"
            loading={priority ? "eager" : "lazy"}
            fetchPriority={lead ? "high" : "auto"}
            decoding="async"
            draggable={false}
          />
        ) : (
          <picture>
            <source type="image/webp" srcSet={responsiveSources(ad.imagePath, ad.imageWidth)} sizes={AD_SIZES} />
            <img
              src={source}
              alt=""
              width={ad.imageWidth || undefined}
              height={ad.imageHeight || undefined}
              className="block h-auto w-full"
              loading={priority ? "eager" : "lazy"}
              fetchPriority={lead ? "high" : "auto"}
              decoding="async"
              draggable={false}
            />
          </picture>
        )}
        {ad.imageMime === "application/pdf" ? <span className="sr-only">{label}</span> : null}
        <span className="flex items-center justify-between gap-3 px-3 py-3 text-sm font-semibold text-navy">
          {label}
          <span aria-hidden="true">↗</span>
        </span>
      </a>
      {ad.offerHeadline || ad.offerCode || ad.offerTerms || exclusive ? (
        <div className="border-t border-[#d7e4db] px-3 py-3 text-sm leading-relaxed text-navy">
          {ad.category ? <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue">{ad.category}</p> : null}
          {ad.offerHeadline ? <p className="mt-1 font-medium">{ad.offerHeadline}</p> : null}
          {ad.offerExpired ? <p className="mt-1 font-medium text-navy">This offer ended {formatDate(ad.offerExpiresOn)}.</p> : exclusive ? <p className="mt-1 text-muted">{exclusive}</p> : null}
          {!ad.offerExpired && ad.offerExpiresOn ? <p className="mt-1 text-muted">Ends {formatDate(ad.offerExpiresOn)}</p> : null}
          {!ad.offerExpired && ad.offerCode ? <OfferCode code={ad.offerCode} campaignId={campaignId} placementId={ad.id} /> : null}
          {ad.offerTerms ? <p className="mt-2 text-muted">{ad.offerTerms}</p> : null}
        </div>
      ) : null}
    </article>
  );
}
