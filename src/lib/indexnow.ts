import fs from "fs";
import path from "path";
import { absoluteUrl } from "./seo";

function indexNowKey() {
  const key = process.env.INDEXNOW_KEY?.trim() || "";
  return /^[a-zA-Z0-9-]{8,128}$/.test(key) ? key : "";
}

/** Writes public/{key}.txt when IndexNow is configured so keyLocation validates. */
export function ensureIndexNowKeyFile() {
  const key = indexNowKey();
  if (!key) return;
  const file = path.join(process.cwd(), "public", `${key}.txt`);
  try {
    if (!fs.existsSync(file)) fs.writeFileSync(file, key, "utf8");
  } catch {
    // Hosting may use a read-only filesystem; owner can place the file manually.
  }
}

/** Notify IndexNow when a public URL changes. No-op unless INDEXNOW_KEY is configured. */
export async function notifyIndexNow(paths: string[]) {
  const key = indexNowKey();
  if (!key || paths.length === 0) return { sent: false as const, reason: "not_configured" as const };
  ensureIndexNowKeyFile();
  const host = new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").host;
  const urlList = [...new Set(paths.map((item) => absoluteUrl(item)))];
  try {
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key, keyLocation: absoluteUrl(`/${key}.txt`), urlList }),
    });
    if (!response.ok) return { sent: false as const, reason: "request_failed" as const, status: response.status };
    return { sent: true as const };
  } catch {
    return { sent: false as const, reason: "network_error" as const };
  }
}
