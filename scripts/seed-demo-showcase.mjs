/**
 * Creates an admin-only draft campaign with 16 fictional demonstration businesses.
 * Kept as draft + example.com destinations so it never appears on public pages/QR.
 */
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import crypto from "node:crypto";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dbPath = path.join(root, "data", "last-stop-mail.sqlite");
const uploads = path.join(root, "data", "uploads");
fs.mkdirSync(uploads, { recursive: true });

const businesses = [
  { name: "Brightline Electric", category: "Home services", offer: "$75 OFF panel upgrade", desc: "Licensed residential electricians serving West Edmonton homes." },
  { name: "Willow & Pine Cleaning", category: "Home services", offer: "Free Consultation", desc: "Detail-focused residential cleaning for busy households." },
  { name: "Northwind Heating & Cooling", category: "Home services", offer: "15% OFF first tune-up", desc: "Furnace, AC and indoor air care for Alberta winters." },
  { name: "Summit Concrete Repair", category: "Home services", offer: "", desc: "Foundation, driveway and sidewalk repair specialists." },
  { name: "Greenridge Landscaping", category: "Home services", offer: "Complimentary Estimate", desc: "Seasonal yard care, planting and outdoor living spaces." },
  { name: "Canvas & Co. Painting", category: "Home services", offer: "$200 OFF interior packages", desc: "Interior and exterior painting for homes and suites." },
  { name: "SteadyMove Relocations", category: "Professional", offer: "", desc: "Careful local moves for apartments and family homes." },
  { name: "Harbour & Hill Realty", category: "Professional", offer: "Free home evaluation", desc: "Neighbourhood-focused real estate guidance." },
  { name: "Prairie Path Mortgages", category: "Professional", offer: "", desc: "Mortgage planning for first-time and relocating buyers." },
  { name: "ClearSight Home Inspect", category: "Professional", offer: "$50 OFF inspection", desc: "Thorough pre-purchase and renovation inspections." },
  { name: "Maple Grove Dental", category: "Health", offer: "New patient exam special", desc: "Family dental care close to home." },
  { name: "Riverbend Wellness Studio", category: "Fitness", offer: "First class complimentary", desc: "Strength, mobility and recovery classes for locals." },
  { name: "TrueFlow Plumbing", category: "Home services", offer: "", desc: "Emergency and planned plumbing for homes and townhouses." },
  { name: "Sunspan Energy", category: "Home services", offer: "Free solar assessment", desc: "Residential solar design and installation support." },
  { name: "Apex Ridge Roofing", category: "Home services", offer: "Complimentary Estimate", desc: "Roof repair and replacement for Edmonton homes." },
  { name: "Hearth & Timber Renovations", category: "Home services", offer: "", desc: "Kitchen, bath and whole-home renovation planning." },
];

const accents = ["#173d2b", "#255b39", "#3d5a4a", "#6b7f5e", "#8a6232", "#2f4f6f", "#5d4d86", "#4a6741"];

function svgFor(business, index) {
  const accent = accents[index % accents.length];
  const offer = business.offer
    ? `<text x="48" y="620" fill="${accent}" font-family="Georgia, serif" font-size="28">${escape(business.offer)}</text>`
    : `<text x="48" y="620" fill="#5c6570" font-family="Arial" font-size="22">Local expertise you can trust</text>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="900" height="780" viewBox="0 0 900 780">
  <rect width="900" height="780" fill="#fffcf8"/>
  <rect x="28" y="28" width="844" height="724" rx="18" fill="#ffffff" stroke="#e6e0d6"/>
  <rect x="28" y="28" width="844" height="110" fill="${accent}"/>
  <text x="56" y="96" fill="#f7f1df" font-family="Georgia, serif" font-size="34">${escape(business.name)}</text>
  <text x="56" y="200" fill="${accent}" font-family="Arial" font-size="18" letter-spacing="3">${escape(business.category.toUpperCase())}</text>
  <text x="56" y="280" fill="#202820" font-family="Georgia, serif" font-size="42">Proudly serving</text>
  <text x="56" y="340" fill="#202820" font-family="Georgia, serif" font-size="42">your neighbourhood.</text>
  <rect x="56" y="390" width="96" height="4" fill="${accent}"/>
  <text x="56" y="470" fill="#5c6570" font-family="Arial" font-size="24">${escape(business.desc.slice(0, 54))}</text>
  <text x="56" y="510" fill="#5c6570" font-family="Arial" font-size="24">${escape(business.desc.slice(54) || "Book a visit this season.")}</text>
  ${offer}
  <text x="56" y="700" fill="#14233b" font-family="Arial" font-size="18">Demonstration advertisement · Last Stop Mail</text>
</svg>`;
}

function escape(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const db = new Database(dbPath);
const stamp = new Date().toISOString();
const slug = "demo-showcase-16";
const existing = db.prepare("SELECT id FROM campaigns WHERE slug = ?").get(slug);
if (existing) {
  console.log(`Demo campaign already exists: ${existing.id}`);
  db.close();
  process.exit(0);
}

const campaignId = crypto.randomUUID();
db.prepare(`
  INSERT INTO campaigns (
    id, slug, name, neighbourhood, eyebrow, headline, summary, communities,
    status, starts_on, ends_on, city, published_meta, dirty, created_at, updated_at, published_at, show_upcoming
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?, NULL, 1, ?, ?, NULL, 0)
`).run(
  campaignId,
  slug,
  "Demonstration Showcase — 16 Businesses",
  "Demonstration Community",
  "Administrator demonstration edition",
  "Hello, Neighbour. Let's Support Local.",
  "Editable demonstration campaign for evaluating postcard layout, offers and rotation before publishing real businesses.",
  "Demonstration Neighbourhood A, Demonstration Neighbourhood B",
  "2026-01-01",
  "2026-12-31",
  "Edmonton",
  stamp,
  stamp,
);

const insert = db.prepare(`
  INSERT INTO placements (
    id, campaign_id, position, side, name, category, destination_url,
    image_path, image_mime, image_width, image_height, original_filename,
    active, description, offer_headline, offer_details, offer_cta, phone,
    services, hero_style, published_json, dirty, created_at, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'image/svg+xml', 900, 780, ?, 1, ?, ?, ?, ?, ?, ?, 'default', NULL, 1, ?, ?)
`);

businesses.forEach((business, index) => {
  const id = crypto.randomUUID();
  const filename = `${id}.svg`;
  fs.writeFileSync(path.join(uploads, filename), svgFor(business, index));
  const position = index + 1;
  insert.run(
    id,
    campaignId,
    position,
    position <= 8 ? "front" : "back",
    business.name,
    business.category,
    `https://example.com/demo/${business.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    filename,
    `${business.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-demo.svg`,
    business.desc,
    business.offer || null,
    business.offer ? "Request a free consultation and mention Last Stop Mail." : null,
    business.offer ? "quote" : "website",
    "780-555-0100",
    business.category,
    stamp,
    stamp,
  );
});

db.close();
console.log(`Created draft demo campaign ${campaignId} (${slug}) with ${businesses.length} businesses.`);
console.log("Preview in admin with ?preview=1 after logging in.");
