"use client";

import { useEffect } from "react";

export function TrackView({
  campaignId,
  variant,
  type = "page_view",
  placementId,
  label,
  community,
  audience,
}: {
  campaignId?: string;
  variant?: "a" | "b";
  type?: "page_view" | "service_view" | "profile_view" | "offer_view";
  placementId?: string;
  label?: string;
  community?: string;
  audience?: "advertiser" | "resident";
}) {
  useEffect(() => {
    const key = `lsm-${type}-${campaignId || label || "site"}-${placementId || ""}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    const source = new URLSearchParams(window.location.search).get("src") === "qr" ? "qr" : audience;
    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ campaignId, placementId, type, variant, source, label, community }),
    }).catch(() => {});
    const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
    if (gtag) gtag("event", type, { event_label: label || campaignId || "", community: community || "" });
  }, [audience, campaignId, community, label, placementId, type, variant]);

  return null;
}
