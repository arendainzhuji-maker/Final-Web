import { createClient } from "@libsql/client";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dbPath = path.join(root, "data", "turso-local.db");
const base = process.env.VERIFY_BASE_URL || "http://127.0.0.1:3000";
const url = process.env.TURSO_DATABASE_URL || process.env.LIBSQL_URL || pathToFileURL(dbPath).href;
const db = createClient({ url, authToken: url.startsWith("file:") ? undefined : process.env.TURSO_AUTH_TOKEN });
const rows = (
  await db.execute(
    `SELECT p.id, p.name, c.slug, c.neighbourhood, c.status
     FROM placements p
     JOIN campaigns c ON c.id = p.campaign_id
     WHERE c.status = 'published' AND p.active = 1
     ORDER BY c.slug, p.position
     LIMIT 40`,
  )
).rows;

if (rows.length === 0) {
  console.log("No published placements found to verify.");
  process.exit(0);
}

const failures = [];
for (const row of rows) {
  const url = `${base}/local/business/${row.id}`;
  try {
    const res = await fetch(url, { redirect: "manual" });
    const text = await res.text();
    const bad =
      !res.ok ||
      text.includes("Attempted to call websiteAction()") ||
      text.includes("websiteAction is on the client") ||
      text.includes("Application error") ||
      text.includes("__NEXT_ERROR__");
    if (bad) {
      failures.push({ id: row.id, name: row.name, status: res.status, snippet: text.slice(0, 180).replace(/\s+/g, " ") });
      console.log(`FAIL ${row.id} ${row.name} → ${res.status}`);
    } else {
      console.log(`OK   ${row.id} ${row.name} → ${res.status}`);
    }
  } catch (error) {
    failures.push({ id: row.id, name: row.name, error: String(error) });
    console.log(`FAIL ${row.id} ${row.name} → ${error}`);
  }
}

const unpublished = (
  await db.execute(
    `SELECT p.id FROM placements p
     JOIN campaigns c ON c.id = p.campaign_id
     WHERE c.status != 'published'
     LIMIT 5`,
  )
).rows;

for (const row of unpublished) {
  const res = await fetch(`${base}/local/business/${row.id}`, { redirect: "manual" });
  if (res.status === 404 || res.status === 200) {
    const text = await res.text();
    const looksPublic = res.status === 200 && text.includes("Meet this local business");
    if (looksPublic) {
      failures.push({ id: row.id, issue: "unpublished profile appears publicly" });
      console.log(`FAIL unpublished ${row.id} leaked`);
    } else {
      console.log(`OK   unpublished ${row.id} blocked (${res.status})`);
    }
  }
}

db.close();

if (failures.length) {
  console.error(`\n${failures.length} verification failure(s).`);
  process.exit(1);
}

console.log(`\nVerified ${rows.length} published business profile(s) against ${base}.`);
