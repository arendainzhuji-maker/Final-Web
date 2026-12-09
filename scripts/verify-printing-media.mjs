import { createClient } from "@libsql/client";
import { get, list } from "@vercel/blob";
import { loadEnvFile } from "./load-migrate-env.mjs";

loadEnvFile(".env.migrate");
const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});
const token = process.env.BLOB_READ_WRITE_TOKEN;

const rows = (
  await db.execute(`SELECT title, image_path FROM content_items WHERE meta LIKE '%printing-product%' OR meta LIKE '%"slot":"printing"%' ORDER BY title`)
).rows;

const results = [];
for (const row of rows) {
  const image = String(row.image_path || "");
  const isBlob = /^https?:\/\//i.test(image);
  let readable = false;
  if (isBlob && token) {
    try {
      const got = await get(image, { access: "private", token });
      readable = Boolean(got?.stream);
    } catch {
      readable = false;
    }
  }
  results.push({ title: row.title, isBlob, readable, host: isBlob ? new URL(image).host : null });
}

const blobs = [];
let cursor;
do {
  const page = await list({ token, cursor, limit: 1000 });
  blobs.push(...page.blobs.map((b) => b.pathname));
  cursor = page.cursor;
} while (cursor);

const printingBlobs = blobs.filter((p) => p.includes("printing-"));
const localLeft = (
  await db.execute(
    `SELECT COUNT(*) AS c FROM content_items WHERE image_path IS NOT NULL AND image_path != '' AND image_path NOT LIKE 'http%'`,
  )
).rows[0];

const ok = results.length >= 6 && results.every((r) => r.isBlob && r.readable) && Number(localLeft.c) === 0;
console.log(
  JSON.stringify(
    {
      ok,
      products: results,
      printingBlobCount: printingBlobs.length,
      totalBlobs: blobs.length,
      remainingLocalContentImages: Number(localLeft.c),
    },
    null,
    2,
  ),
);
db.close();
if (!ok) process.exit(1);
