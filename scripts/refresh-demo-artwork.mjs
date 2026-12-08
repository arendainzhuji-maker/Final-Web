/**
 * Refresh demonstration advertisement + cover artwork for the draft demo campaign.
 * Keeps existing editable records; only replaces uploaded image files.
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
  console.error("Demo campaign not found. Run seed-demo-showcase.mjs first.");
  process.exit(1);
}

const palettes = [
  { bg: "#173d2b", panel: "#255b39", ink: "#f7f1df", accent: "#c9a24a" },
  { bg: "#2f4f6f", panel: "#4a6d8c", ink: "#f4f7fb", accent: "#d9e6f2" },
  { bg: "#5a4632", panel: "#8a6232", ink: "#fff8ec", accent: "#e7c48a" },
  { bg: "#3d5a4a", panel: "#6b7f5e", ink: "#f4f8f1", accent: "#d7e4db" },
  { bg: "#4a3048", panel: "#6d4a6a", ink: "#fbf4f8", accent: "#e5c7d8" },
  { bg: "#1f3b4d", panel: "#356078", ink: "#eef6fb", accent: "#9fc3d8" },
  { bg: "#3f4a2e", panel: "#66754a", ink: "#f5f7ee", accent: "#d5dfb8" },
  { bg: "#5c2e2e", panel: "#8a4545", ink: "#fff5f3", accent: "#e8b4b0" },
];

function escape(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function adSvg(placement, index) {
  const p = palettes[index % palettes.length];
  const offer = placement.offer_headline
    ? `<rect x="48" y="560" width="420" height="64" rx="12" fill="${p.accent}"/><text x="68" y="600" fill="${p.bg}" font-family="Georgia, serif" font-size="28" font-weight="700">${escape(placement.offer_headline)}</text>`
    : `<text x="48" y="600" fill="${p.ink}" fill-opacity="0.75" font-family="Arial" font-size="22">Trusted local service</text>`;
  const layouts = index % 3;
  if (layouts === 1) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="800" viewBox="0 0 1000 800">
  <rect width="1000" height="800" fill="${p.bg}"/>
  <circle cx="820" cy="120" r="180" fill="${p.panel}" fill-opacity="0.55"/>
  <text x="64" y="120" fill="${p.ink}" font-family="Arial" font-size="20" letter-spacing="3">${escape((placement.category || "LOCAL").toUpperCase())}</text>
  <text x="64" y="210" fill="${p.ink}" font-family="Georgia, serif" font-size="54">${escape(placement.name)}</text>
  <text x="64" y="290" fill="${p.ink}" fill-opacity="0.85" font-family="Arial" font-size="26">${escape((placement.description || "").slice(0, 58))}</text>
  ${offer}
</svg>`;
  }
  if (layouts === 2) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="800" viewBox="0 0 1000 800">
  <rect width="1000" height="800" fill="#fffdf8"/>
  <rect x="0" y="0" width="1000" height="220" fill="${p.bg}"/>
  <text x="56" y="95" fill="${p.ink}" font-family="Georgia, serif" font-size="42">${escape(placement.name)}</text>
  <text x="56" y="150" fill="${p.ink}" fill-opacity="0.8" font-family="Arial" font-size="20" letter-spacing="2">${escape((placement.category || "").toUpperCase())}</text>
  <rect x="56" y="280" width="888" height="420" rx="18" fill="${p.panel}"/>
  <text x="88" y="360" fill="${p.ink}" font-family="Georgia, serif" font-size="40">Neighbourhood ready.</text>
  <text x="88" y="420" fill="${p.ink}" fill-opacity="0.9" font-family="Arial" font-size="24">${escape((placement.description || "").slice(0, 64))}</text>
  ${placement.offer_headline ? `<text x="88" y="520" fill="${p.accent}" font-family="Georgia, serif" font-size="30">${escape(placement.offer_headline)}</text>` : ""}
</svg>`;
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="800" viewBox="0 0 1000 800">
  <rect width="1000" height="800" fill="#f4f1ea"/>
  <rect x="36" y="36" width="928" height="728" rx="20" fill="#fffef9" stroke="#e4dccf"/>
  <rect x="36" y="36" width="320" height="728" fill="${p.bg}"/>
  <text x="64" y="120" fill="${p.ink}" font-family="Arial" font-size="18" letter-spacing="2">${escape((placement.category || "").toUpperCase())}</text>
  <text x="64" y="210" fill="${p.ink}" font-family="Georgia, serif" font-size="36">${escape(placement.name.split(" ")[0] || placement.name)}</text>
  <text x="400" y="180" fill="${p.bg}" font-family="Georgia, serif" font-size="44">${escape(placement.name)}</text>
  <text x="400" y="250" fill="#5c6570" font-family="Arial" font-size="24">${escape((placement.description || "").slice(0, 60))}</text>
  ${placement.offer_headline ? `<rect x="400" y="320" width="480" height="70" rx="14" fill="${p.accent}"/><text x="424" y="365" fill="${p.bg}" font-family="Georgia, serif" font-size="28">${escape(placement.offer_headline)}</text>` : ""}
</svg>`;
}

function coverSvg(placement, index) {
  const p = palettes[index % palettes.length];
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
  <defs>
    <linearGradient id="g${index}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p.bg}"/>
      <stop offset="100%" stop-color="${p.panel}"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="675" fill="url(#g${index})"/>
  <circle cx="980" cy="120" r="220" fill="${p.accent}" fill-opacity="0.18"/>
  <text x="64" y="520" fill="${p.ink}" font-family="Georgia, serif" font-size="48">${escape(placement.name)}</text>
  <text x="64" y="575" fill="${p.ink}" fill-opacity="0.8" font-family="Arial" font-size="24">${escape(placement.category || "Local business")}</text>
</svg>`;
}

function logoSvg(placement, index) {
  const p = palettes[index % palettes.length];
  const initials = String(placement.name || "LS")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || "")
    .join("")
    .toUpperCase();
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
  <rect width="240" height="240" rx="36" fill="${p.bg}"/>
  <text x="120" y="138" text-anchor="middle" fill="${p.ink}" font-family="Georgia, serif" font-size="72">${escape(initials)}</text>
</svg>`;
}

const placements = db
  .prepare("SELECT id, name, category, description, offer_headline, image_path, logo_path, hero_image_path FROM placements WHERE campaign_id = ? ORDER BY position")
  .all(campaign.id);

const update = db.prepare(`
  UPDATE placements
  SET image_path = ?, image_mime = 'image/svg+xml', image_width = 1000, image_height = 800,
      logo_path = ?, logo_mime = 'image/svg+xml',
      hero_image_path = ?, hero_image_mime = 'image/svg+xml',
      dirty = 1, updated_at = ?
  WHERE id = ?
`);

const stamp = new Date().toISOString();
placements.forEach((placement, index) => {
  const adFile = `${placement.id}.svg`;
  const logoFile = `${placement.id}-logo.svg`;
  const coverFile = `${placement.id}-cover.svg`;
  fs.writeFileSync(path.join(uploads, adFile), adSvg(placement, index));
  fs.writeFileSync(path.join(uploads, logoFile), logoSvg(placement, index));
  fs.writeFileSync(path.join(uploads, coverFile), coverSvg(placement, index));
  update.run(adFile, logoFile, coverFile, stamp, placement.id);
});

db.prepare("UPDATE campaigns SET dirty = 1, updated_at = ? WHERE id = ?").run(stamp, campaign.id);
db.close();
console.log(`Refreshed artwork for ${placements.length} demonstration businesses.`);
