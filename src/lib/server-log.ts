/** Safe server-side logging for production diagnostics. Never log secrets or PII. */

type LogFields = Record<string, string | number | boolean | null | undefined>;

function scrub(value: string) {
  return value
    .replace(/(password|secret|token|authorization|api[_-]?key)\s*[:=]\s*\S+/gi, "$1=[redacted]")
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[redacted-email]")
    .slice(0, 500);
}

export function serverLog(scope: string, event: string, fields: LogFields = {}) {
  const payload: Record<string, string | number | boolean | null> = {
    scope,
    event,
    ts: new Date().toISOString(),
    vercel: Boolean(process.env.VERCEL),
    node: process.version,
    platform: process.platform,
    arch: process.arch,
  };
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined) continue;
    payload[key] = typeof value === "string" ? scrub(value) : value;
  }
  console.error(JSON.stringify(payload));
}

export function logCaughtError(scope: string, error: unknown, fields: LogFields = {}) {
  const err = error instanceof Error ? error : new Error(String(error));
  const code = typeof error === "object" && error && "code" in error ? String((error as { code?: unknown }).code || "") : "";
  serverLog(scope, "exception", {
    ...fields,
    name: err.name,
    message: err.message,
    code: code || null,
  });
}
