export async function register() {
  // Reserved for future OpenTelemetry wiring.
}

export function onRequestError(
  error: { digest?: string } & Error,
  request: { path: string; method: string },
  context: { routerKind: string; routePath: string; routeType: string },
) {
  const code =
    typeof error === "object" && error && "code" in error ? String((error as { code?: unknown }).code || "") : "";
  console.error(
    JSON.stringify({
      scope: "next-onRequestError",
      event: "exception",
      ts: new Date().toISOString(),
      vercel: Boolean(process.env.VERCEL),
      node: process.version,
      platform: process.platform,
      arch: process.arch,
      digest: error.digest || null,
      path: request.path,
      method: request.method,
      routerKind: context.routerKind,
      routePath: context.routePath,
      routeType: context.routeType,
      name: error.name,
      message: String(error.message || "").slice(0, 500),
      code: code || null,
    }),
  );
}
