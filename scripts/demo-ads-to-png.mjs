import Database from "better-sqlite3";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const db = new Database(path.join(root, "data", "last-stop-mail.sqlite"));
const rows = db
  .prepare(
    "SELECT id, image_path, image_width, image_height FROM placements WHERE campaign_id = (SELECT id FROM campaigns WHERE slug = ?) ORDER BY position",
  )
  .all("demo-showcase-16");

const upd = db.prepare(
  "UPDATE placements SET image_path = ?, image_mime = ?, dirty = 1, updated_at = ? WHERE id = ?",
);
const stamp = new Date().toISOString();

for (const row of rows) {
  const svgPath = path.join(root, "data", "uploads", row.image_path);
  const pngName = String(row.image_path).replace(/\.svg$/i, ".png");
  const pngPath = path.join(root, "data", "uploads", pngName);
  await sharp(svgPath, { density: 144 })
    .resize(row.image_width, row.image_height, { fit: "fill" })
    .png()
    .toFile(pngPath);
  upd.run(pngName, "image/png", stamp, row.id);
  console.log(`${pngName} ${row.image_width}x${row.image_height}`);
}

db.prepare("UPDATE campaigns SET dirty = 1, updated_at = ? WHERE slug = ?").run(stamp, "demo-showcase-16");
db.close();
