/**
 * Replace demonstration advertisement artwork with mixed aspect ratios
 * (portrait, landscape, square, wide) for integrity testing.
 */
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const db = new Database(path.join(root, "data", "last-stop-mail.sqlite"));
const uploads = path.join(root, "data", "uploads");
fs.mkdirSync(uploads, { recursive: true });

const campaign = db.prepare("SELECT id FROM campaigns WHERE slug = ?").get("demo-showcase-16");
if (!campaign) {
  console.error("Demo campaign missing.");
  process.exit(1);
}

const formats = [
  { key: "landscape", width: 1200, height: 900 },
  { key: "portrait", width: 800, height: 1100 },
  { key: "square", width: 1000, height: 1000 },
  { key: "wide", width: 1600, height: 700 },
];

const palettes = [
  ["#173d2b", "#f7f1df", "#c9a24a"],
  ["#2f4f6f", "#f4f7fb", "#9fc3d8"],
  ["#5a4632", "#fff8ec", "#e7c48a"],
  ["#3d5a4a", "#f4f8f1", "#d7e4db"],
  ["#4a3048", "#fbf4f8", "#e5c7d8"],
  ["#1f3b4d", "#eef6fb", "#7aa7c2"],
  ["#3f4a2e", "#f5f7ee", "#d5dfb8"],
  ["#5c2e2e", "#fff5f3", "#e8b4b0"],
];

function escape(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function adSvg(placement, index) {
  const format = formats[index % formats.length];
  const [bg, ink, accent] = palettes[index % palettes.length];
  const { width, height, key } = format;
  const offer = placement.offer_headline
    ? `<rect x="40" y="${height - 120}" width="${Math.min(520, width - 80)}" height="64" rx="12" fill="${accent}"/><text x="56" y="${height - 80}" fill="${bg}" font-family="Georgia, serif" font-size="28">${escape(placement.offer_headline)}</text>`
    : "";
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="${width}" height="${height}" fill="${bg}"/>
  <text x="40" y="48" fill="${ink}" fill-opacity="0.7" font-family="Arial" font-size="18" letter-spacing="2">${escape(key.toUpperCase())} · ${width}×${height}</text>
  <text x="40" y="120" fill="${ink}" font-family="Arial" font-size="20" letter-spacing="2">${escape((placement.category || "").toUpperCase())}</text>
  <text x="40" y="190" fill="${ink}" font-family="Georgia, serif" font-size="${key === "wide" ? 42 : 48}">${escape(placement.name)}</text>
  <text x="40" y="250" fill="${ink}" fill-opacity="0.85" font-family="Arial" font-size="24">${escape((placement.description || "").slice(0, 70))}</text>
  <rect x="40" y="280" width="120" height="6" fill="${accent}"/>
  ${offer}
  <text x="40" y="${height - 28}" fill="${ink}" fill-opacity="0.55" font-family="Arial" font-size="16">Demonstration artwork · do not crop</text>
</svg>`;
}

const placements = db
  .prepare("SELECT id, name, category, description, offer_headline FROM placements WHERE campaign_id = ? ORDER BY position")
  .all(campaign.id);

const update = db.prepare(`
  UPDATE placements
  SET image_path = ?, image_mime = 'image/svg+xml', image_width = ?, image_height = ?, dirty = 1, updated_at = ?
  WHERE id = ?
`);
const stamp = new Date().toISOString();

placements.forEach((placement, index) => {
  const format = formats[index % formats.length];
  const filename = `${placement.id}.svg`;
  fs.writeFileSync(path.join(uploads, filename), adSvg(placement, index));
  update.run(filename, format.width, format.height, stamp, placement.id);
});

db.prepare("UPDATE campaigns SET dirty = 1, updated_at = ? WHERE id = ?").run(stamp, campaign.id);
db.close();
console.log(`Updated ${placements.length} ads with mixed ratios: landscape, portrait, square, wide.`);
