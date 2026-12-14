"use client";
import { useState } from "react";

export function BusinessWebsiteHero({
  src, alt, label, name, position = "center",
}: { src: string; alt: string; label: string; name: string; position?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="ss-front-media business-site-front">
      {failed ? (
        <div className="business-site-front-fallback">
          <span>LOCAL BUSINESS SPOTLIGHT</span>
          <strong>{name}</strong>
        </div>
      ) : (
        <img className="ss-front-image" src={src} alt={alt}
          width={1200} height={900} decoding="async" fetchPriority="high"
          style={{ objectPosition: position }}
          onError={() => setFailed(true)} />
      )}
      {!failed ? <span className="ss-front-caption">{label}</span> : null}
    </div>
  );
}
