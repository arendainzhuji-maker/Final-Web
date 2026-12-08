"use client";

import { useState } from "react";
import { InquiryForm } from "./InquiryForm";

export function AdvertiseSection({
  campaignId,
  sourcePath = "/",
  startOpen = false,
  inquiry = false,
  inqError = "",
}: {
  campaignId?: string;
  sourcePath?: string;
  startOpen?: boolean;
  inquiry?: boolean;
  inqError?: string;
}) {
  const [open, setOpen] = useState(startOpen || inquiry || Boolean(inqError));

  return (
    <section id="advertise" className="shell scroll-mt-24 py-12 text-center md:py-16">
      <h2 className="font-serif text-3xl text-navy md:text-4xl">Your Business Could Be Featured Next.</h2>
      <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-muted">
        Reach homeowners in your community through Last Stop Mail&apos;s neighbourhood advertising campaigns.
      </p>
      {!open ? (
        <button type="button" className="btn mt-6" onClick={() => setOpen(true)}>
          Get Featured →
        </button>
      ) : (
        <div className="mx-auto mt-8 max-w-xl text-left">
          <InquiryForm campaignId={campaignId} sourcePath={sourcePath} initialSuccess={inquiry} initialError={inqError} />
        </div>
      )}
    </section>
  );
}
