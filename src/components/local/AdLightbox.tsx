"use client";

import { useEffect, useState } from "react";
import { adAspectStyle, adSizes, adSrcSet, mediaUrl } from "@/lib/ad-media";

function toMediaPath(src: string) {
  if (src.startsWith("/api/media/")) return src.slice("/api/media/".length);
  if (src.startsWith("http") || src.startsWith("/")) return "";
  return src;
}

export function AdLightbox({
  src,
  alt,
  width,
  height,
}: {
  src: string;
  alt: string;
  width?: number | null;
  height?: number | null;
}) {
  const [open, setOpen] = useState(false);
  const path = toMediaPath(src);
  const display = path ? mediaUrl(path, 1000) : src;
  const large = path ? mediaUrl(path, 1600) : src;
  const srcSet = path ? adSrcSet(path) : undefined;

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button type="button" className="bp-ad-trigger" onClick={() => setOpen(true)} aria-label={`Enlarge ${alt}`}>
        <img
          src={display}
          srcSet={srcSet}
          sizes={adSizes("profile")}
          alt={alt}
          className="bp-ad-image"
          width={width || undefined}
          height={height || undefined}
          style={adAspectStyle(width, height)}
        />
        <span className="bp-ad-hint">Click to enlarge</span>
      </button>
      {open ? (
        <div className="bp-lightbox" role="dialog" aria-modal="true" aria-label={alt} onClick={() => setOpen(false)}>
          <img
            src={large}
            srcSet={srcSet}
            sizes={adSizes("lightbox")}
            alt={alt}
            className="bp-lightbox-image"
            width={width || undefined}
            height={height || undefined}
            style={adAspectStyle(width, height)}
            onClick={(event) => event.stopPropagation()}
          />
          <button type="button" className="bp-lightbox-close" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
      ) : null}
    </>
  );
}
