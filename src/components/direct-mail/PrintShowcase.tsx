"use client";

/** Floating flyer, postcard and door hanger composition for the Direct Mail hero. */
export function PrintShowcase() {
  return (
    <div className="dm-showcase" aria-hidden="true">
      <div className="dm-showcase-glow" />
      <article className="dm-piece dm-flyer">
        <p className="dm-piece-kicker">Your local business.</p>
        <p className="dm-piece-title">Good things grow locally.</p>
        <span className="dm-piece-wash" />
      </article>
      <article className="dm-piece dm-postcard">
        <header className="dm-postcard-bar">Last Stop Mail</header>
        <div className="dm-postcard-body">
          <div>
            <p className="dm-piece-title">Make a local impression.</p>
            <span className="dm-piece-chip">Support local</span>
          </div>
          <span className="dm-house" />
        </div>
      </article>
      <article className="dm-piece dm-hanger">
        <span className="dm-hanger-hole" />
        <p className="dm-hanger-title">Hello, Neighbour.</p>
        <span className="dm-hanger-rule" />
        <span className="dm-piece-chip is-light">Discover local</span>
      </article>
      <p className="dm-showcase-caption">Postcards · Flyers · Door Hangers</p>
    </div>
  );
}
