"use client";

import Link from "next/link";

type EventName = "quote_click" | "contact_click" | "service_view";

export function track(event: EventName | "form_start", label?: string, source = "advertiser") {
  const body = JSON.stringify({ type: event, label: label || "", source });
  void fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
  const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
  if (gtag) gtag("event", event, { event_label: label || "" });
}

export function TrackedLink({
  href,
  event,
  label,
  source = "advertiser",
  className,
  children,
}: {
  href: string;
  event: EventName;
  label?: string;
  source?: "advertiser" | "resident";
  className?: string;
  children: React.ReactNode;
}) {
  const classNames = className || "";
  if (href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("http")) {
    return (
      <a href={href} className={classNames} onClick={() => track(event, label || href, source)}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classNames} onClick={() => track(event, label || href, source)}>
      {children}
    </Link>
  );
}
