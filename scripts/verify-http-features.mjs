/**
 * Hit critical public + admin HTTP endpoints against a running server.
 * Usage: node scripts/verify-http-features.mjs [baseUrl]
 */
import { createClient } from "@libsql/client";
import path from "path";
import { pathToFileURL } from "url";

const base = (process.argv[2] || "http://127.0.0.1:3012").replace(/\/$/, "");
const origin = base;

const sql = createClient({
  url: process.env.TURSO_DATABASE_URL?.trim() || process.env.LIBSQL_URL?.trim() || pathToFileURL(path.join(process.cwd(), "data", "turso-local.db")).href,
  authToken: process.env.TURSO_AUTH_TOKEN?.trim(),
});

const camp = (await sql.execute(`SELECT id, slug FROM campaigns WHERE status = 'published' LIMIT 1`)).rows[0];
const place = (
  await sql.execute({
    sql: `SELECT id, image_path, name FROM placements WHERE campaign_id = ? AND active = 1 LIMIT 1`,
    args: [camp.id],
  })
).rows[0];
sql.close();

async function req(pathname, init = {}) {
  const headers = { ...(init.headers || {}) };
  if (init.json) {
    headers["content-type"] = "application/json";
    headers.accept = headers.accept || "application/json";
  }
  if (!headers.origin && init.method && init.method !== "GET") headers.origin = origin;
  const res = await fetch(`${base}${pathname}`, {
    redirect: "manual",
    ...init,
    headers,
    body: init.json ? JSON.stringify(init.json) : init.body,
  });
  const text = await res.text();
  return { status: res.status, headers: res.headers, text, location: res.headers.get("location") };
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

const results = [];
function record(name, ok, detail) {
  results.push({ name, ok, detail });
  console.log(`${ok ? "OK  " : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
}

for (const p of ["/", "/printing", "/delivery", "/direct-mail", "/quote", "/local", "/our-work"]) {
  const r = await req(p);
  record(`GET ${p}`, r.status === 200 && !/RecoveryScreen|Database unavailable/i.test(r.text), `status=${r.status}`);
}
{
  const editions = await req("/editions");
  record("GET /editions", [200, 308, 307, 302].includes(editions.status), `status=${editions.status}`);
}

const edition = await req(`/local/st-albert/${camp.slug}`.replace(/\/+/g, "/").replace("http:", "http:"));
// Prefer community-aware path; also try flat slug path used in redirects
let editionOk = edition.status === 200;
let editionDetail = `status=${edition.status}`;
if (!editionOk) {
  const alt = await req(`/offers/${camp.slug}`);
  const alt2 = await req(`/local/st-albert-december-2026`);
  editionOk = alt.status === 200 || alt2.status === 200 || alt.status === 307 || alt2.status === 307 || alt.status === 308 || alt2.status === 308;
  editionDetail = `primary=${edition.status} offers=${alt.status} legacy=${alt2.status}`;
}
record("GET edition", editionOk, editionDetail);

const qrLand = await req(`/offers/${camp.slug}?src=qr`);
record("GET QR landing", [200, 307, 308, 302].includes(qrLand.status), `status=${qrLand.status}`);

if (place?.image_path && !/^https?:/i.test(place.image_path)) {
  const media = await req(`/api/media/${encodeURIComponent(place.image_path)}`);
  record("GET /api/media existing", media.status === 200, `status=${media.status} file=${place.image_path}`);
}

const track = await req("/api/track", {
  method: "POST",
  json: { type: "page_view", campaignId: camp.id, source: "qr" },
  headers: { origin },
});
record("POST /api/track page_view", track.status === 200 && /"ok":\s*true/.test(track.text), `status=${track.status}`);

const formStart = await req("/api/track", {
  method: "POST",
  json: { type: "form_start", source: "advertiser" },
  headers: { origin },
});
record("POST /api/track form_start", formStart.status === 200, `status=${formStart.status}`);

const inquireBad = await req("/api/inquire", {
  method: "POST",
  headers: { origin, accept: "application/json", "content-type": "application/x-www-form-urlencoded" },
  body: "businessName=&contactName=&email=",
});
record("POST /api/inquire validation", inquireBad.status === 400, `status=${inquireBad.status}`);

const started = String(Date.now() - 5000);
const inquireOk = await req("/api/inquire", {
  method: "POST",
  headers: { origin, accept: "application/json", "content-type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({
    businessName: "Verify Co",
    contactName: "Verify Person",
    email: "verify@example.com",
    phone: "8259933458",
    industry: "Printing",
    neighbourhood: "Edmonton",
    message: "Migration verification inquiry — safe to delete.",
    sourcePath: "/quote",
    started,
  }).toString(),
});
record("POST /api/inquire create", inquireOk.status === 200 && /"ok":\s*true/.test(inquireOk.text), `status=${inquireOk.status} body=${inquireOk.text.slice(0, 120)}`);

const subBad = await req("/api/subscribe", {
  method: "POST",
  headers: { origin, accept: "application/json", "content-type": "application/x-www-form-urlencoded" },
  body: "email=",
});
record("POST /api/subscribe validation", subBad.status === 400 || subBad.status === 422, `status=${subBad.status}`);

const profile = await req(`/local/business/${place.id}`);
record("GET business profile", profile.status === 200, `status=${profile.status}`);

const offer = await req(`/local/offer/${place.id}`);
record("GET offer page", [200, 404].includes(offer.status), `status=${offer.status}`);

const loginPage = await req("/admin/login");
record("GET /admin/login", loginPage.status === 200, `status=${loginPage.status}`);

const adminGate = await req("/admin");
record("GET /admin unauth redirect", [303, 307, 302, 401].includes(adminGate.status) || adminGate.location?.includes("login"), `status=${adminGate.status} loc=${adminGate.location}`);

const badLogin = await req("/api/admin/login", {
  method: "POST",
  json: { email: "nobody@example.com", password: "wrong-password-verify" },
});
record("POST /api/admin/login reject", badLogin.status === 401 || badLogin.status === 400, `status=${badLogin.status}`);

const email = process.env.ADMIN_EMAIL?.trim();
const password = process.env.ADMIN_PASSWORD?.trim();
assert(email && password, "ADMIN_EMAIL and ADMIN_PASSWORD must be set for admin HTTP checks");

const goodLogin = await req("/api/admin/login", { method: "POST", json: { email, password } });
const setCookie = typeof goodLogin.headers.getSetCookie === "function" ? goodLogin.headers.getSetCookie() : [];
const cookieHeader = setCookie.map((c) => c.split(";")[0]).join("; ");
record("POST /api/admin/login", goodLogin.status === 200 && Boolean(cookieHeader), `status=${goodLogin.status} cookies=${setCookie.length}`);

const dash = await req("/admin", { headers: { cookie: cookieHeader } });
record("GET /admin dashboard", dash.status === 200 && /Performance|Campaign|QR/i.test(dash.text), `status=${dash.status}`);

const campaignsPage = await req("/admin/campaigns", { headers: { cookie: cookieHeader } });
record("GET /admin/campaigns", campaignsPage.status === 200 && /campaign/i.test(campaignsPage.text), `status=${campaignsPage.status}`);

const editor = await req(`/admin/campaigns/${camp.id}`, { headers: { cookie: cookieHeader } });
record("GET campaign editor + QR", editor.status === 200 && (/src=qr|QR|qrcode/i.test(editor.text) || editor.text.includes(camp.slug)), `status=${editor.status}`);

for (const adminPath of ["/admin/studio", "/admin/inquiries", "/admin/subscribers", "/admin/printing", "/admin/delivery", "/admin/hero", "/admin/communities"]) {
  const page = await req(adminPath, { headers: { cookie: cookieHeader } });
  record(`GET ${adminPath}`, page.status === 200, `status=${page.status}`);
}

const createDenied = await req("/api/admin/campaigns", { method: "POST", json: { name: "" }, headers: { cookie: "lsm_session=invalid" } });
record("POST /api/admin/campaigns unauthorized", [401, 303, 307].includes(createDenied.status), `status=${createDenied.status}`);

const failed = results.filter((r) => !r.ok);
console.log(JSON.stringify({ ok: failed.length === 0, base, camp, place: { id: place.id, name: place.name }, passed: results.length - failed.length, failed: failed.length }, null, 2));
if (failed.length) {
  console.error(failed);
  process.exit(1);
}
