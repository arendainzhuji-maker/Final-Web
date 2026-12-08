"use client";

import { useState } from "react";

export function OfferCode({
  code,
  campaignId,
  placementId,
}: {
  code: string;
  campaignId: string;
  placementId: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ campaignId, placementId, type: "code_copy" }),
    });
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <code className="rounded-full bg-mist px-3 py-2 text-sm font-semibold tracking-wide text-navy">{code}</code>
      <button type="button" className="btn-quiet" onClick={copy}>
        {copied ? "Copied" : "Copy Code"}
      </button>
    </div>
  );
}
