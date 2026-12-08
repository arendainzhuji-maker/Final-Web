"use client";

export type DesignAdSlot = "left" | "right" | "front";

type Piece = { src?: string | null; alt?: string };

/** Landscape promotional print samples for the No Design showcase. */
export function DesignArtworkShowcase({
  pieces = {},
}: {
  pieces?: Partial<Record<DesignAdSlot, Piece>>;
}) {
  return (
    <div className="pr-design-stage" aria-hidden="true">
      <figure className="pr-design-piece pr-design-left">
        {pieces.left?.src ? (
          <img src={pieces.left.src} alt="" className="pr-design-art" />
        ) : (
          <article className="pr-flyer pr-flyer-electrical">
            <header className="pr-flyer-bar">Electrical Services</header>
            <div className="pr-flyer-body">
              <div className="pr-flyer-copy">
                <p className="pr-flyer-headline">$75 OFF</p>
                <p className="pr-flyer-sub">Your next panel upgrade</p>
                <span className="pr-flyer-btn">Get a Quote</span>
              </div>
              <span className="pr-flyer-graphic pr-flyer-bolt" />
            </div>
          </article>
        )}
      </figure>

      <figure className="pr-design-piece pr-design-right">
        {pieces.right?.src ? (
          <img src={pieces.right.src} alt="" className="pr-design-art" />
        ) : (
          <article className="pr-flyer pr-flyer-cleaning">
            <div className="pr-flyer-body">
              <div className="pr-flyer-copy">
                <p className="pr-flyer-kicker">Home Cleaning</p>
                <p className="pr-flyer-title">A fresh start.</p>
                <p className="pr-flyer-headline">15% OFF</p>
                <span className="pr-flyer-btn">Book Today</span>
              </div>
              <span className="pr-flyer-graphic pr-flyer-house" />
            </div>
          </article>
        )}
      </figure>

      <figure className="pr-design-piece pr-design-front">
        {pieces.front?.src ? (
          <img src={pieces.front.src} alt="" className="pr-design-art" />
        ) : (
          <article className="pr-flyer pr-flyer-heating">
            <header className="pr-flyer-bar">Heating &amp; Cooling</header>
            <div className="pr-flyer-body">
              <div className="pr-flyer-copy">
                <p className="pr-flyer-headline">FREE ESTIMATE</p>
                <p className="pr-flyer-sub">Comfort in every season.</p>
                <span className="pr-flyer-btn">Contact Us</span>
              </div>
              <span className="pr-flyer-graphic pr-flyer-hvac" />
            </div>
          </article>
        )}
      </figure>
    </div>
  );
}
