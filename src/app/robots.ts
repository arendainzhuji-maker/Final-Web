import type { MetadataRoute } from "next";

/**
 * Search crawlers: allow public pages.
 * Training crawlers: not specially disallowed here — preserve existing open policy unless the owner opts out later.
 * OAI-SearchBot is explicitly allowed so ChatGPT Search can discover public pages (independent of GPTBot).
 */
export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const disallow = ["/admin/", "/api/", "/go/", "/local/saved", "/unsubscribe/", "/local/business/demo-", "/local/offer/demo-"];
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow,
      },
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow,
      },
      {
        userAgent: "Bingbot",
        allow: "/",
        disallow,
      },
      {
        userAgent: "OAI-SearchBot",
        allow: "/",
        disallow,
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
