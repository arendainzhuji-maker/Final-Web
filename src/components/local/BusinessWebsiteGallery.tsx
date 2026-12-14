"use client";

import { useRef, useState, type CSSProperties } from "react";
import type { BusinessWebsitePhoto } from "@/lib/business-website-media";

export function BusinessWebsiteGallery({
  businessName,
  photos,
  website,
}: {
  businessName: string;
  photos: BusinessWebsitePhoto[];
  website: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(0);
  const [failed, setFailed] = useState<string[]>([]);
  const active = photos[selected];

  function open(index: number) {
    if (failed.includes(photos[index].src)) return;
    setSelected(index);
    dialog.current?.showModal();
  }

  return (
    <>
      <div className={`ss-gallery business-site-gallery${photos.length === 1 ? " is-single" : photos.length === 2 ? " is-pair" : ""}`}
        aria-label={`Images from ${businessName}'s website`}>
        {photos.map((photo, i) => (
          <figure key={photo.src} className={i === 0 ? "ss-gallery-card is-feature" : "ss-gallery-card"}
            style={{ "--ss-gallery-photo": `url("${photo.src}")`, "--ss-gallery-focus": photo.position || "center" } as CSSProperties}>
            {failed.includes(photo.src) ? (
              <a className="business-site-gallery-unavailable" href={website} target="_blank" rel="noopener noreferrer">
                <span>Visit {businessName}'s website</span>
                <small>View the original image ↗</small>
              </a>
            ) : (
              <button type="button" className="ss-gallery-trigger" onClick={() => open(i)}
                aria-label={`Enlarge ${businessName}: ${photo.label}`}>
                <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async"
                  width={960} height={720} style={{ objectPosition: photo.position || "center" }}
                  onError={() => setFailed((current) => [...current, photo.src])} />
                <span className="ss-zoom-icon" aria-hidden="true">↗</span>
              </button>
            )}
            <figcaption>{photo.label}</figcaption>
          </figure>
        ))}
      </div>
      <dialog ref={dialog} className="ss-lightbox" aria-label={`Photo from ${businessName}'s website`}
        onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        <div className="ss-lightbox-inner">
          <button type="button" className="ss-lightbox-close" onClick={() => dialog.current?.close()}>
            Close <span aria-hidden="true">×</span>
          </button>
          {active && !failed.includes(active.src) ? (
            <img src={active.src} alt={active.alt} width={1200} height={900}
              onError={() => {setFailed((current) => [...current, active.src]);dialog.current?.close();}} />
          ) : null}
          {active ? <p>{active.label}</p> : null}
        </div>
      </dialog>
    </>
  );
}
