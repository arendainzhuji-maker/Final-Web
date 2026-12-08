"use client";

import type { HeroPieceKey } from "@/lib/printing-products";

type PieceArt = { src: string; alt: string };

/** Floating print materials — each piece keeps fixed proportions; artwork is replaceable via admin. */
export function PrintingHeroShowcase({
  pieces = {},
}: {
  pieces?: Partial<Record<HeroPieceKey, PieceArt>>;
}) {
  return (
    <div className="pr-showcase" aria-hidden="true">
      <div className="pr-showcase-glow" />

      <article className="pr-piece pr-flyer">
        {pieces.flyer ? (
          <img src={pieces.flyer.src} alt="" className="pr-piece-art" />
        ) : (
          <>
            <header className="pr-flyer-bar">
              <span>Last Stop Mail</span>
              <p>Grow Locally.</p>
            </header>
            <span className="pr-house" />
            <span className="pr-piece-chip">Print ready</span>
          </>
        )}
      </article>

      <article className="pr-piece pr-postcard">
        {pieces.postcard ? (
          <img src={pieces.postcard.src} alt="" className="pr-piece-art" />
        ) : (
          <>
            <header className="pr-postcard-bar">Last Stop Mail</header>
            <div className="pr-postcard-body">
              <div>
                <p className="pr-piece-title">Good things grow locally.</p>
                <span className="pr-piece-chip">Support local</span>
              </div>
              <span className="pr-house" />
            </div>
          </>
        )}
      </article>

      <article className="pr-piece pr-card">
        {pieces.card ? (
          <img src={pieces.card.src} alt="" className="pr-piece-art" />
        ) : (
          <>
            <span className="pr-card-mark">M</span>
            <div>
              <p className="pr-card-name">Last Stop Mail</p>
              <span className="pr-card-lines" />
            </div>
          </>
        )}
      </article>

      <article className="pr-piece pr-hanger">
        {pieces.hanger ? (
          <img src={pieces.hanger.src} alt="" className="pr-piece-art" />
        ) : (
          <>
            <span className="pr-hanger-hole" />
            <p className="pr-hanger-title">Hello, neighbour.</p>
            <span className="pr-hanger-rule" />
            <span className="pr-piece-chip is-light">Learn more</span>
          </>
        )}
      </article>

      <p className="pr-showcase-caption">Flyers · Postcards · Door Hangers · Cards</p>
    </div>
  );
}
