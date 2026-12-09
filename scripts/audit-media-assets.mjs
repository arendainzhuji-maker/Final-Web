import fs from "fs";
import path from "path";
import { createClient } from "@libsql/client";
import { list } from "@vercel/blob";
import { loadEnvFile } from "./load-migrate-env.mjs";

loadEnvFile(".env.migrate");

const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const content = await db.execute(`SELECT id, kind, title, image_path, meta FROM content_items ORDER BY kind, title`);
console.log(
  "CONTENT",
  JSON.stringify(
    content.rows.map((r) => ({
      id: r.id,
      kind: r.kind,
      title: r.title,
      image: r.image_path,
      slot: (() => {
        try {
          return JSON.parse(String(r.meta || "{}")).slot || null;
        } catch {
          return null;
        }
      })(),
    })),
    null,
    2,
  ),
);

const pathCols = [
  ["campaigns", ["cover_path", "front_art_path", "back_art_path"]],
  ["placements", ["image_path", "logo_path", "hero_image_path"]],
  ["content_items", ["image_path"]],
];

const refs = new Set();
for (const [table, cols] of pathCols) {
  const rows = (await db.execute(`SELECT ${cols.map((c) => `"${c}"`).join(",")} FROM "${table}"`)).rows;
  for (const row of rows) {
    for (const col of cols) {
      const v = row[col];
      if (typeof v === "string" && v.trim()) refs.add(v.trim());
    }
  }
}

const localOnly = [...refs].filter((v) => !/^https?:\/\//i.test(v));
const blobUrls = [...refs].filter((v) => /^https?:\/\//i.test(v));
console.log(JSON.stringify({ refCount: refs.size, localOnlyCount: localOnly.length, blobUrlCount: blobUrls.length, localOnly }, null, 2));

const uploadsDir = path.join(process.cwd(), "data", "uploads");
const localFiles = fs.existsSync(uploadsDir)
  ? fs.readdirSync(uploadsDir).filter((f) => fs.statSync(path.join(uploadsDir, f)).isFile())
  : [];
const publicPrinting = fs.existsSync(path.join(process.cwd(), "public", "images", "printing"))
  ? fs.readdirSync(path.join(process.cwd(), "public", "images", "printing"))
  : [];
console.log(JSON.stringify({ localUploadCount: localFiles.length, publicPrinting }, null, 2));

const token = process.env.BLOB_READ_WRITE_TOKEN;
const blobs = [];
if (token) {
  let cursor;
  do {
    const page = await list({ token, cursor, limit: 1000 });
    blobs.push(...page.blobs.map((b) => ({ pathname: b.pathname, url: b.url })));
    cursor = page.cursor;
  } while (cursor);
}
console.log(
  JSON.stringify(
    {
      blobObjectCount: blobs.length,
      blobSample: blobs.slice(0, 15).map((b) => b.pathname),
      printingBlobHits: blobs.filter((b) => /print|flyer|postcard|brochure|hanger|business-card|custom/i.test(b.pathname)),
      missingLocalOnDisk: localOnly.filter((name) => !fs.existsSync(path.join(uploadsDir, name))),
      localPresentOnDisk: localOnly.filter((name) => fs.existsSync(path.join(uploadsDir, name))),
    },
    null,
    2,
  ),
);

db.close();
