"use client";

import Link from "next/link";

export function BeyondMailbox() {
  return (
    <section className="cp-beyond">
      <div className="shell px-4 py-16 md:py-20">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-white/75">Physical mail. Digital connection.</p>
        <h2 className="mt-3 max-w-3xl font-serif text-4xl leading-tight text-white md:text-6xl">Beyond the Mailbox.</h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80">
          Your business doesn&apos;t disappear when the postcard gets put away. Residents can scan the QR code to discover your services, explore your offers and connect with your business online.
        </p>

        <div className="cp-bridge mt-10" aria-hidden="true">
          <div className="cp-bridge-card">
            <div className="cp-bridge-grid">
              {Array.from({ length: 6 }).map((_, index) => (
                <span key={index} className={`cp-bridge-cell cp-bridge-cell-${index + 1}`} />
              ))}
            </div>
            <div className="cp-qr" />
            <p>COMMUNITY EDITION</p>
          </div>
          <div className="cp-bridge-flow">
            <span />
          </div>
          <div className="cp-bridge-phone">
            <p className="cp-bridge-phone-brand">Last Stop Mail</p>
            <p className="cp-bridge-phone-title">Local offers.</p>
            <div className="cp-bridge-chips">
              <span>Discover local</span>
              <span>Special offers</span>
              <span>Explore more</span>
            </div>
          </div>
        </div>

        <Link href="/local" className="btn mt-10 bg-white text-[#255b39] hover:bg-[#f4f1ea]">
          Explore Local Businesses →
        </Link>
      </div>
    </section>
  );
}
