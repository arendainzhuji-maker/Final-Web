"use client";

import { useRef, useState, type CSSProperties } from "react";

const photos = [
  {
    src: "https://surfacesociety.ca/assets/img/photos/hero.jpg",
    alt: "Charcoal marble metallic epoxy flooring with a reflective finish and window reflections",
    caption: "Metallic · Charcoal marble",
    focus: "50% 66%",
  },
  {
    src: "https://surfacesociety.ca/assets/img/photos/service-garage.jpg",
    alt: "An open garage with grey decorative flake epoxy flooring",
    caption: "Garage · Decorative flake",
    focus: "50% 75%",
  },
  {
    src: "https://surfacesociety.ca/assets/img/photos/gallery-03.jpg",
    alt: "A commercial shop bay with completed epoxy floor coating",
    caption: "Commercial · Shop bay",
    focus: "50% 70%",
  },
] as const;

export function SurfaceSocietyGallery() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(0);
  const photo = photos[selected];

  function enlarge(index: number) {
    setSelected(index);
    dialogRef.current?.showModal();
  }

  return (
    <>
      <div className="ss-gallery" aria-label="Surface Society completed floor projects">
        {photos.map((item, index) => (
          <figure className={index === 0 ? "ss-gallery-card is-feature" : "ss-gallery-card"} key={item.src}
            style={{ "--ss-gallery-photo": `url("${item.src}")`, "--ss-gallery-focus": item.focus } as CSSProperties}>
            <button
              type="button"
              className="ss-gallery-trigger"
              onClick={() => enlarge(index)}
              aria-label={`View full photo: ${item.caption}`}
            >
              <img src={item.src} alt={item.alt} width={960} height={720} loading="lazy" decoding="async" />
              <span className="ss-zoom-icon" aria-hidden="true">↗</span>
            </button>
            <figcaption>{item.caption}</figcaption>
          </figure>
        ))}
      </div>
      <dialog
        ref={dialogRef}
        className="ss-lightbox"
        aria-label={`Surface Society photo: ${photo.caption}`}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        <div className="ss-lightbox-inner">
          <button type="button" className="ss-lightbox-close" onClick={() => dialogRef.current?.close()}>
            Close <span aria-hidden="true">×</span>
          </button>
          <img src={photo.src} alt={photo.alt} width={1200} height={1400} />
          <p>{photo.caption}</p>
        </div>
      </dialog>
    </>
  );
}
