/**
 * Refresh demonstration ads/logos/covers to standardized dimensions.
 * Postcard ads: 1200×600 · Covers: 1200×675 · Logos: 500×500
 */
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const db = new Database(path.join(root, "data", "last-stop-mail.sqlite"));
const uploads = path.join(root, "data", "uploads");
fs.mkdirSync(uploads, { recursive: true });

const campaign = db.prepare("SELECT id FROM campaigns WHERE slug = ?").get("demo-showcase-16");
if (!campaign) {
  console.error("Demo campaign missing.");
  process.exit(1);
}

const AD_W = 1200;
const AD_H = 600;
const COVER_W = 1200;
const COVER_H = 675;
const LOGO = 500;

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
  const [bg, ink, accent] = palettes[index % palettes.length];
  const offer = placement.offer_headline
    ? `<rect x="48" y="470" width="520" height="64" rx="12" fill="${accent}"/><text x="68" y="512" fill="${bg}" font-family="Georgia, serif" font-size="28">${escape(placement.offer_headline)}</text>`
    : "";
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${AD_W}" height="${AD_H}" viewBox="0 0 ${AD_W} ${AD_H}">
  <rect width="${AD_W}" height="${AD_H}" fill="${bg}"/>
  <text x="48" y="48" fill="${ink}" fill-opacity="0.65" font-family="Arial" font-size="18" letter-spacing="2">1200×600 · 2:1</text>
  <text x="48" y="110" fill="${ink}" font-family="Arial" font-size="20" letter-spacing="2">${escape((placement.category || "").toUpperCase())}</text>
  <text x="48" y="180" fill="${ink}" font-family="Georgia, serif" font-size="48">${escape(placement.name)}</text>
  <text x="48" y="235" fill="${ink}" fill-opacity="0.85" font-family="Arial" font-size="24">${escape((placement.description || "").slice(0, 72))}</text>
  <rect x="48" y="260" width="120" height="6" fill="${accent}"/>
  ${offer}
  <text x="48" y="568" fill="${ink}" fill-opacity="0.5" font-family="Arial" font-size="16">Demonstration artwork · editable in admin</text>
</svg>`;
}

function coverSvg(placement, index) {
  const [bg, ink, accent] = palettes[index % palettes.length];
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${COVER_W}" height="${COVER_H}" viewBox="0 0 ${COVER_W} ${COVER_H}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="${accent}"/>
    </linearGradient>
  </defs>
  <rect width="${COVER_W}" height="${COVER_H}" fill="url(#g)"/>
  <text x="48" y="56" fill="${ink}" fill-opacity="0.7" font-family="Arial" font-size="18" letter-spacing="2">1200×675 · 16:9 COVER</text>
  <text x="48" y="340" fill="${ink}" font-family="Georgia, serif" font-size="42">${escape(placement.name)}</text>
</svg>`;
}

function logoSvg(placement, index) {
  const [bg, ink] = palettes[index % palettes.length];
  const initial = escape((placement.name || "?").trim().charAt(0).toUpperCase() || "?");
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${LOGO}" height="${LOGO}" viewBox="0 0 ${LOGO} ${LOGO}">
  <rect width="${LOGO}" height="${LOGO}" rx="72" fill="${bg}"/>
  <text x="250" y="295" text-anchor="middle" fill="${ink}" font-family="Georgia, serif" font-size="220">${initial}</text>
</svg>`;
}

const placements = db
  .prepare(
    "SELECT id, name, category, description, offer_headline FROM placements WHERE campaign_id = ? ORDER BY position",
  )
  .all(campaign.id);

const update = db.prepare(`
  UPDATE placements
  SET image_path = ?, image_mime = ?, image_width = ?, image_height = ?,
      logo_path = ?, logo_mime = ?,
      hero_image_path = ?, hero_style = 'photo',
      dirty = 1, updated_at = ?
  WHERE id = ?
`);
const stamp = new Date().toISOString();

for (const [index, placement] of placements.entries()) {
  const adSvgPath = path.join(uploads, `${placement.id}-ad.svg`);
  const coverSvgPath = path.join(uploads, `${placement.id}-cover.svg`);
  const logoSvgPath = path.join(uploads, `${placement.id}-logo.svg`);
  fs.writeFileSync(adSvgPath, adSvg(placement, index));
  fs.writeFileSync(coverSvgPath, coverSvg(placement, index));
  fs.writeFileSync(logoSvgPath, logoSvg(placement, index));

  const adPng = `${placement.id}.png`;
  const coverPng = `${placement.id}-cover.png`;
  const logoPng = `${placement.id}-logo.png`;

  await sharp(adSvgPath, { density: 144 }).resize(AD_W, AD_H, { fit: "fill" }).png().toFile(path.join(uploads, adPng));
  await sharp(coverSvgPath, { density: 144 }).resize(COVER_W, COVER_H, { fit: "fill" }).png().toFile(path.join(uploads, coverPng));
  await sharp(logoSvgPath, { density: 144 }).resize(LOGO, LOGO, { fit: "fill" }).png().toFile(path.join(uploads, logoPng));

  update.run(adPng, "image/png", AD_W, AD_H, logoPng, "image/png", coverPng, stamp, placement.id);
  console.log(`${placement.name}: ad ${AD_W}x${AD_H}, cover ${COVER_W}x${COVER_H}, logo ${LOGO}x${LOGO}`);
}

db.prepare("UPDATE campaigns SET dirty = 1, updated_at = ? WHERE id = ?").run(stamp, campaign.id);
db.close();
console.log(`Updated ${placements.length} demonstration businesses to standardized dimensions.`);
