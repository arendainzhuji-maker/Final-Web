import Database from "better-sqlite3";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const db = new Database(path.join(root, "data", "last-stop-mail.sqlite"), { readonly: true });
const c = db.prepare("SELECT * FROM campaigns WHERE slug = ?").get("demo-showcase-16");
console.log({
  slug: c?.slug,
  neighbourhood: c?.neighbourhood,
  status: c?.status,
  month: c?.month,
});
const dims = db
  .prepare(
    "SELECT name, image_width, image_height FROM placements WHERE campaign_id = (SELECT id FROM campaigns WHERE slug = ?) ORDER BY position",
  )
  .all("demo-showcase-16");
for (const d of dims) {
  console.log(`${d.name}: ${d.image_width}x${d.image_height} (${(d.image_width / d.image_height).toFixed(2)})`);
}
db.close();
