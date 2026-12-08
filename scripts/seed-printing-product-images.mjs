import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import Database from "better-sqlite3";
import sharp from "sharp";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const assets = path.join(
  process.env.USERPROFILE || "",
  ".cursor",
  "projects",
  "c-Users-zhuji-Projects-last-stop-mail",
  "assets",
);
const publicDir = path.join(root, "public", "images", "printing");
const dataDir = path.join(root, "data");
const uploads = path.join(dataDir, "uploads");
const dbPath = path.join(dataDir, "last-stop-mail.sqlite");

const WIDTH = 1600;
const HEIGHT = 1000;

const products = [
  {
    name: "Flyers",
    quoteValue: "Flyers",
    body: "Promote your services, events and special offers.",
    slug: "flyers",
    source: "image-1f92a3d2-8d14-47eb-a62d-c441a7798eb5-f2a1470c-40bd-4253-8720-5158d0e4fb68.png",
    sortOrder: 1,
  },
  {
    name: "Postcards",
    quoteValue: "Postcards",
    body: "Make a memorable impression with direct mail.",
    slug: "postcards",
    source: "image-8165bb14-0b76-4e9d-8ed2-46c4b268844f-47ccdb72-4715-437c-b0ed-7210796ad423.png",
    sortOrder: 2,
  },
  {
    name: "Door Hangers",
    quoteValue: "Door hangers",
    body: "Take your message directly to the doorstep.",
    slug: "door-hangers",
    source: "image-a7d9f249-fb5c-42ff-baf0-205b4d0dd9d9-044c76ba-8f94-400f-b75a-6a07beabb9e5.png",
    sortOrder: 3,
  },
  {
    name: "Business Cards",
    quoteValue: "Business cards",
    body: "Make every introduction count.",
    slug: "business-cards",
    source: "image-853c7967-534c-46a6-a841-9b5004834da8-592b45aa-a011-483d-ac03-9ae71c86b12e.png",
    sortOrder: 4,
  },
  {
    name: "Brochures",
    quoteValue: "Brochures",
    body: "Tell your business’s story in greater detail.",
    slug: "brochures",
    source: "image-fdb95e56-441a-451f-9c6f-d95dcc35f515-1301515f-ca31-4a13-bf14-36b29551705c.jpg",
    sortOrder: 5,
  },
  {
    name: "Custom Printing",
    quoteValue: "Custom marketing materials",
    body: "Something different? Let’s bring it to life.",
    slug: "custom-printing",
    source: "image-76f3cbc2-2902-43f0-b141-62e14857d973-dade6776-457c-4e2c-b42e-e8afbf097f46.png",
    sortOrder: 6,
  },
];

fs.mkdirSync(publicDir, { recursive: true });
fs.mkdirSync(uploads, { recursive: true });

const db = new Database(dbPath);
db.exec(`
  CREATE TABLE IF NOT EXISTS content_items (
    id TEXT PRIMARY KEY,
    kind TEXT NOT NULL,
    title TEXT NOT NULL,
    subtitle TEXT NOT NULL DEFAULT '',
    body TEXT NOT NULL DEFAULT '',
    meta TEXT NOT NULL DEFAULT '{}',
    image_path TEXT,
    image_mime TEXT,
    published INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`);

const find = db.prepare(
  `SELECT id, image_path FROM content_items
   WHERE kind = 'showcase' AND (json_extract(meta, '$.slot') = 'printing-product' OR json_extract(meta, '$.slot') = 'printing')
     AND lower(title) = lower(?)`,
);
const insert = db.prepare(
  `INSERT INTO content_items
    (id, kind, title, subtitle, body, meta, image_path, image_mime, published, sort_order, created_at, updated_at)
   VALUES (?, 'showcase', ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
);
const update = db.prepare(
  `UPDATE content_items
   SET subtitle = ?, body = ?, meta = ?, image_path = ?, image_mime = ?, published = 1, sort_order = ?, updated_at = ?
   WHERE id = ?`,
);

for (const product of products) {
  const sourcePath = path.join(assets, product.source);
  if (!fs.existsSync(sourcePath)) {
    throw new Error(`Missing source image for ${product.name}: ${product.source}`);
  }

  const publicFile = `${product.slug}.jpg`;
  const publicPath = path.join(publicDir, publicFile);
  const buffer = await sharp(sourcePath)
    .rotate()
    .resize(WIDTH, HEIGHT, { fit: "cover", position: "centre" })
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();

  fs.writeFileSync(publicPath, buffer);

  const uploadName = `printing-${product.slug}-${randomUUID()}.jpg`;
  fs.writeFileSync(path.join(uploads, uploadName), buffer);

  const stamp = new Date().toISOString();
  const meta = JSON.stringify({ slot: "printing-product" });
  const existing = find.get(product.name);
  if (existing) {
    if (existing.image_path) {
      const old = path.join(uploads, existing.image_path);
      if (fs.existsSync(old) && existing.image_path !== uploadName) fs.rmSync(old, { force: true });
    }
    update.run(product.quoteValue, product.body, meta, uploadName, "image/jpeg", product.sortOrder, stamp, existing.id);
    console.log(`Updated ${product.name} → ${uploadName}`);
  } else {
    insert.run(randomUUID(), product.name, product.quoteValue, product.body, meta, uploadName, "image/jpeg", product.sortOrder, stamp, stamp);
    console.log(`Created ${product.name} → ${uploadName}`);
  }
}

console.log("Done. Public copies in public/images/printing/");
