/**
 * Upload local data/uploads to Vercel Blob and rewrite Turso path columns.
 * Loads credentials from .env.migrate (never logs secret values).
 */
import { createClient } from "@libsql/client";
import { put } from "@vercel/blob";
import fs from "fs";
import path from "path";
import { loadEnvFile } from "./load-migrate-env.mjs";

loadEnvFile(path.join(process.cwd(), ".env.migrate"));

const url = process.env.TURSO_DATABASE_URL?.trim();
const authToken = process.env.TURSO_AUTH_TOKEN?.trim();
const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
const access = process.env.BLOB_ACCESS?.trim() === "public" ? "public" : "private";

if (!url || !authToken || !blobToken) {
  console.error("Missing TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, or BLOB_READ_WRITE_TOKEN in .env.migrate");
  process.exit(1);
}

const uploadsDir = path.join(process.cwd(), "data", "uploads");
const db = createClient({ url, authToken });

const pathColumns = [
  ["campaigns", ["cover_path", "front_art_path", "back_art_path"]],
  ["placements", ["image_path", "logo_path", "hero_image_path"]],
  ["content_items", ["image_path"]],
];

const refs = new Set();
for (const [table, cols] of pathColumns) {
  const rows = (await db.execute(`SELECT ${cols.map((c) => `"${c}"`).join(", ")} FROM "${table}"`)).rows;
  for (const row of rows) {
    for (const col of cols) {
      const value = row[col];
      if (typeof value === "string" && value && !/^https?:\/\//i.test(value)) refs.add(value);
    }
  }
}

const rewrite = new Map();
let uploaded = 0;
let skippedMissing = 0;
let failed = 0;

for (const rel of [...refs].sort()) {
  const local = path.join(uploadsDir, rel);
  if (!fs.existsSync(local)) {
    skippedMissing += 1;
    continue;
  }
  const ext = path.extname(rel).toLowerCase();
  const contentType =
    ext === ".png"
      ? "image/png"
      : ext === ".jpg" || ext === ".jpeg"
        ? "image/jpeg"
        : ext === ".webp"
          ? "image/webp"
          : ext === ".svg"
            ? "image/svg+xml"
            : ext === ".pdf"
              ? "application/pdf"
              : "application/octet-stream";
  try {
    const blob = await put(`uploads/${rel}`, fs.readFileSync(local), {
      access,
      contentType,
      addRandomSuffix: false,
      allowOverwrite: true,
      token: blobToken,
    });
    rewrite.set(rel, blob.url);
    uploaded += 1;
  } catch (error) {
    failed += 1;
    console.error(`FAIL ${rel}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

let updatedCells = 0;
for (const [table, cols] of pathColumns) {
  for (const col of cols) {
    for (const [from, to] of rewrite) {
      const result = await db.execute({
        sql: `UPDATE "${table}" SET "${col}" = ? WHERE "${col}" = ?`,
        args: [to, from],
      });
      updatedCells += Number(result.rowsAffected || 0);
    }
  }
}

// Keep published placement snapshots pointing at Blob URLs when the live path was rewritten.
let updatedSnapshots = 0;
const snapshots = await db.execute(`SELECT id, published_json FROM placements WHERE published_json IS NOT NULL`);
for (const row of snapshots.rows) {
  let parsed;
  try {
    parsed = JSON.parse(String(row.published_json));
  } catch {
    continue;
  }
  let changed = false;
  for (const key of ["imagePath", "logoPath", "heroImagePath"]) {
    const current = parsed?.[key];
    if (typeof current === "string" && rewrite.has(current)) {
      parsed[key] = rewrite.get(current);
      changed = true;
    }
  }
  if (!changed) continue;
  await db.execute({
    sql: `UPDATE placements SET published_json = ? WHERE id = ?`,
    args: [JSON.stringify(parsed), row.id],
  });
  updatedSnapshots += 1;
}

db.close();

console.log(
  JSON.stringify(
    {
      ok: failed === 0,
      access,
      referencedLocalPaths: refs.size,
      uploaded,
      skippedMissing,
      failed,
      rewrites: rewrite.size,
      updatedCells,
      updatedSnapshots,
      sampleUrlHost: [...rewrite.values()][0] ? new URL([...rewrite.values()][0]).host : null,
    },
    null,
    2,
  ),
);
if (failed) process.exit(1);
