export function clientIp(req: Request) {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "local";
}

export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function wantsJson(req: Request) {
  return req.headers.get("accept")?.includes("application/json") ?? false;
}

export function safeReturnUrl(req: Request, fallback = "/") {
  const referer = req.headers.get("referer");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (!referer || !host) return new URL(fallback, req.url);
  try {
    const url = new URL(referer);
    if (url.host !== host) return new URL(fallback, req.url);
    url.search = "";
    url.hash = "";
    return url;
  } catch {
    return new URL(fallback, req.url);
  }
}

export function isSafeHttpUrl(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;
    if (url.username || url.password) return false;
    if (url.pathname === "/go" || url.pathname.startsWith("/go/")) return false;
    return true;
  } catch {
    return false;
  }
}

export function cookieOptions(maxAge: number) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "";
  // Only mark cookies Secure on HTTPS. Production builds on http://localhost must still
  // accept the edition rotation cookie or the public campaign page never finishes rendering.
  const secure = siteUrl.startsWith("https://");
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    maxAge,
  };
}
