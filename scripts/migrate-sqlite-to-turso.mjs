/**
 * Migrate a verified SQLite snapshot into Turso/libSQL (local file or remote).
 * Usage:
 *   node scripts/migrate-sqlite-to-turso.mjs <verified.sqlite> [target-url]
 * Env:
 *   TURSO_DATABASE_URL / LIBSQL_URL + TURSO_AUTH_TOKEN for remote
 *   Default target: file:data/turso-local.db
 *   BLOB_READ_WRITE_TOKEN optional — uploads media files and rewrites paths
 */
import Database from "better-sqlite3";
import { createClient } from "@libsql/client";
import { put } from "@vercel/blob";
import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";

const root = process.cwd();
const sourcePath = path.resolve(root, process.argv[2] || "");
if (!sourcePath || !fs.existsSync(sourcePath)) {
  console.error("Usage: node scripts/migrate-sqlite-to-turso.mjs <verified.sqlite> [target-url]");
  process.exit(1);
}

const targetUrl =
  process.argv[3]?.trim() ||
  process.env.TURSO_DATABASE_URL?.trim() ||
  process.env.LIBSQL_URL?.trim() ||
  pathToFileURL(path.join(root, "data", "turso-local.db")).href;

const authToken = targetUrl.startsWith("file:") ? undefined : process.env.TURSO_AUTH_TOKEN?.trim();
const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
const uploadsDir = path.join(root, "data", "uploads");

const SKIP_TABLES = new Set(["sqlite_sequence"]);

const source = new Database(sourcePath, { readonly: true, fileMustExist: true });
const integrity = source.pragma("integrity_check");
const integrityOk =
  Array.isArray(integrity) &&
  integrity.length === 1 &&
  (integrity[0].integrity_check === "ok" || integrity[0] === "ok" || Object.values(integrity[0])[0] === "ok");
if (!integrityOk) {
  console.error("Source failed integrity_check:", integrity);
  process.exit(1);
}

const tableNames = source
  .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
  .all()
  .map((r) => r.name)
  .filter((n) => !SKIP_TABLES.has(n));

const sourceCounts = {};
for (const name of tableNames) {
  sourceCounts[name] = source.prepare(`SELECT COUNT(*) AS c FROM "${name}"`).get().c;
}

if (targetUrl.startsWith("file:")) {
  const filePath = path.resolve(decodeURIComponent(new URL(targetUrl).pathname.replace(/^\/([A-Za-z]:)/, "$1")));
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  for (const suffix of ["-wal", "-shm"]) {
    const side = `${filePath}${suffix}`;
    if (fs.existsSync(side)) fs.unlinkSync(side);
  }
}

const dest = createClient({ url: targetUrl, authToken });

async function exec(sql, args = []) {
  return dest.execute({ sql, args });
}

// Copy schema (tables + indexes) from sqlite_master
const schemaRows = source
  .prepare(
    `SELECT type, name, sql FROM sqlite_master
     WHERE sql IS NOT NULL
       AND name NOT LIKE 'sqlite_%'
       AND name NOT IN ('sqlite_sequence')
     ORDER BY CASE type WHEN 'table' THEN 0 WHEN 'index' THEN 1 ELSE 2 END, name`,
  )
  .all();

for (const row of schemaRows) {
  if (!row.sql) continue;
  await exec(row.sql);
}

const pathRewrite = new Map();
const mediaColumns = [
  "cover_path",
  "front_art_path",
  "back_art_path",
  "image_path",
  "logo_path",
  "hero_image_path",
  "path",
  "value",
];

async function maybeUpload(relativeOrUrl) {
  if (!relativeOrUrl || typeof relativeOrUrl !== "string") return relativeOrUrl;
  if (/^https?:\/\//i.test(relativeOrUrl)) return relativeOrUrl;
  if (!blobToken) return relativeOrUrl;
  if (pathRewrite.has(relativeOrUrl)) return pathRewrite.get(relativeOrUrl);

  const local = path.join(uploadsDir, relativeOrUrl);
  if (!fs.existsSync(local)) {
    pathRewrite.set(relativeOrUrl, relativeOrUrl);
    return relativeOrUrl;
  }
  const bytes = fs.readFileSync(local);
  const blob = await put(`uploads/${relativeOrUrl}`, bytes, {
    access: process.env.BLOB_ACCESS?.trim() === "public" ? "public" : "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    token: blobToken,
  });
  pathRewrite.set(relativeOrUrl, blob.url);
  return blob.url;
}

function rewriteRow(table, row) {
  const out = { ...row };
  for (const col of mediaColumns) {
    if (col in out && typeof out[col] === "string") {
      // value column only for content_items media-ish keys — leave as-is unless path-like
      if (col === "value" && table === "content_items") {
        const key = row.key || row.id || "";
        if (!/path|image|cover|art|logo|hero|upload|file/i.test(String(key)) && !/\.(png|jpe?g|webp|gif|svg|pdf)$/i.test(out[col])) {
          continue;
        }
      }
      // sync rewrite map filled in async pass — placeholder; actual rewrite after uploads
    }
  }
  return out;
}

// First pass: collect media paths
const mediaPaths = new Set();
for (const table of tableNames) {
  const cols = source.prepare(`PRAGMA table_info("${table}")`).all().map((c) => c.name);
  const relevant = cols.filter((c) => mediaColumns.includes(c));
  if (!relevant.length) continue;
  const rows = source.prepare(`SELECT ${relevant.map((c) => `"${c}"`).join(", ")} FROM "${table}"`).all();
  for (const row of rows) {
    for (const col of relevant) {
      const v = row[col];
      if (typeof v === "string" && v && !/^https?:\/\//i.test(v) && !v.includes("\n") && v.length < 500) {
        if (col === "value" && table === "content_items") {
          if (!/\.(png|jpe?g|webp|gif|svg|pdf)$/i.test(v) && !v.startsWith("uploads/")) continue;
        }
        mediaPaths.add(v);
      }
    }
  }
}

let uploaded = 0;
let skippedMissing = 0;
for (const rel of mediaPaths) {
  const next = await maybeUpload(rel);
  if (next !== rel && next.startsWith("http")) uploaded += 1;
  else if (blobToken && !fs.existsSync(path.join(uploadsDir, rel))) skippedMissing += 1;
}

function applyPathRewrites(row) {
  const out = { ...row };
  for (const key of Object.keys(out)) {
    if (typeof out[key] === "string" && pathRewrite.has(out[key])) {
      out[key] = pathRewrite.get(out[key]);
    }
  }
  return out;
}

const migrated = {};
for (const table of tableNames) {
  const cols = source.prepare(`PRAGMA table_info("${table}")`).all().map((c) => c.name);
  const rows = source.prepare(`SELECT * FROM "${table}"`).all().map(applyPathRewrites);
  migrated[table] = 0;
  if (!rows.length) continue;

  const placeholders = cols.map(() => "?").join(", ");
  const colList = cols.map((c) => `"${c}"`).join(", ");
  const sql = `INSERT INTO "${table}" (${colList}) VALUES (${placeholders})`;

  const batchSize = 40;
  for (let i = 0; i < rows.length; i += batchSize) {
    const chunk = rows.slice(i, i + batchSize);
    await dest.batch(
      chunk.map((row) => ({
        sql,
        args: cols.map((c) => {
          const v = row[c];
          if (typeof v === "boolean") return v ? 1 : 0;
          return v ?? null;
        }),
      })),
      "write",
    );
    migrated[table] += chunk.length;
  }
}

const destCounts = {};
const mismatches = [];
for (const table of tableNames) {
  const result = await exec(`SELECT COUNT(*) AS c FROM "${table}"`);
  const c = Number(result.rows[0].c);
  destCounts[table] = c;
  if (c !== sourceCounts[table]) mismatches.push({ table, source: sourceCounts[table], dest: c });
}

// Spot-check IDs for key tables
const idChecks = {};
for (const table of ["campaigns", "placements", "admins", "inquiries", "subscribers", "content_items", "communities"]) {
  if (!tableNames.includes(table)) continue;
  const srcIds = source.prepare(`SELECT id FROM "${table}" ORDER BY id`).all().map((r) => String(r.id));
  const destIds = (await exec(`SELECT id FROM "${table}" ORDER BY id`)).rows.map((r) => String(r.id));
  idChecks[table] = {
    source: srcIds.length,
    dest: destIds.length,
    match: JSON.stringify(srcIds) === JSON.stringify(destIds),
  };
  if (!idChecks[table].match) mismatches.push({ table, issue: "id_set_mismatch" });
}

source.close();
dest.close();

const report = {
  ok: mismatches.length === 0,
  sourcePath,
  targetUrl: targetUrl.startsWith("file:") ? targetUrl : targetUrl.replace(/\/\/.*@/, "//***@"),
  sourceCounts,
  destCounts,
  migrated,
  idChecks,
  blob: {
    tokenPresent: Boolean(blobToken),
    mediaPathsSeen: mediaPaths.size,
    uploaded,
    skippedMissing,
    rewrites: pathRewrite.size,
  },
  mismatches,
};

console.log(JSON.stringify(report, null, 2));
if (!report.ok) process.exit(1);
