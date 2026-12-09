/** Sync published_json media paths to live Blob URLs already stored on placements/campaigns. */
import { createClient } from "@libsql/client";
import { loadEnvFile } from "./load-migrate-env.mjs";

loadEnvFile(".env.migrate");
const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const placements = await db.execute(`SELECT id, image_path, logo_path, hero_image_path, published_json FROM placements`);
let updated = 0;
for (const row of placements.rows) {
  if (!row.published_json) continue;
  let parsed;
  try {
    parsed = JSON.parse(String(row.published_json));
  } catch {
    continue;
  }
  let changed = false;
  const pairs = [
    ["imagePath", row.image_path],
    ["logoPath", row.logo_path],
    ["heroImagePath", row.hero_image_path],
  ];
  for (const [key, live] of pairs) {
    if (typeof live === "string" && /^https?:\/\//i.test(live) && parsed[key] !== live) {
      parsed[key] = live;
      changed = true;
    }
  }
  if (!changed) continue;
  await db.execute({ sql: `UPDATE placements SET published_json = ? WHERE id = ?`, args: [JSON.stringify(parsed), row.id] });
  updated += 1;
}

const campaigns = await db.execute(`SELECT id, cover_path, front_art_path, back_art_path, published_meta FROM campaigns`);
let updatedMeta = 0;
for (const row of campaigns.rows) {
  if (!row.published_meta) continue;
  let parsed;
  try {
    parsed = JSON.parse(String(row.published_meta));
  } catch {
    continue;
  }
  let changed = false;
  const pairs = [
    ["coverPath", row.cover_path],
    ["frontArtPath", row.front_art_path],
    ["backArtPath", row.back_art_path],
  ];
  for (const [key, live] of pairs) {
    if (typeof live === "string" && /^https?:\/\//i.test(live) && parsed[key] !== live) {
      parsed[key] = live;
      changed = true;
    }
  }
  if (!changed) continue;
  await db.execute({ sql: `UPDATE campaigns SET published_meta = ? WHERE id = ?`, args: [JSON.stringify(parsed), row.id] });
  updatedMeta += 1;
}

console.log(JSON.stringify({ ok: true, updatedPlacements: updated, updatedCampaignMeta: updatedMeta }, null, 2));
db.close();
