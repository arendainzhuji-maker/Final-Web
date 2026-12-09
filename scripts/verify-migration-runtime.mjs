/**
 * Runtime validation against Turso/libSQL (local file or remote).
 * Does not treat a Next.js build alone as success.
 */
import { createClient } from "@libsql/client";
import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";

const root = process.cwd();
const expectedSource =
  process.argv[2] ||
  fs
    .readdirSync(path.join(root, "backups"))
    .filter((f) => f.startsWith("last-stop-mail-verified-") && f.endsWith(".sqlite"))
    .sort()
    .at(-1);

if (!expectedSource) {
  console.error("No verified backup found. Run checkpoint-sqlite-backup.mjs first.");
  process.exit(1);
}

const sourcePath = path.resolve(root, expectedSource.startsWith("backups") ? expectedSource : path.join("backups", expectedSource));
const targetUrl =
  process.env.TURSO_DATABASE_URL?.trim() ||
  process.env.LIBSQL_URL?.trim() ||
  pathToFileURL(path.join(root, "data", "turso-local.db")).href;

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

// Source counts via better-sqlite3
const Database = (await import("better-sqlite3")).default;
const source = new Database(sourcePath, { readonly: true, fileMustExist: true });
const tables = source
  .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
  .all()
  .map((r) => r.name)
  .filter((n) => n !== "sqlite_sequence");
const sourceCounts = Object.fromEntries(tables.map((t) => [t, source.prepare(`SELECT COUNT(*) AS c FROM "${t}"`).get().c]));

const dest = createClient({
  url: targetUrl,
  authToken: targetUrl.startsWith("file:") ? undefined : process.env.TURSO_AUTH_TOKEN?.trim(),
});

const destCounts = {};
for (const table of tables) {
  const row = (await dest.execute(`SELECT COUNT(*) AS c FROM "${table}"`)).rows[0];
  destCounts[table] = Number(row.c);
  assert(destCounts[table] === sourceCounts[table], `Count mismatch ${table}: source=${sourceCounts[table]} dest=${destCounts[table]}`);
}

// Transaction commit + rollback via interactive tx
const probeTable = "_migration_probe";
await dest.execute(`CREATE TABLE IF NOT EXISTS ${probeTable} (id TEXT PRIMARY KEY, note TEXT)`);
await dest.execute(`DELETE FROM ${probeTable}`);

{
  const tx = await dest.transaction("write");
  await tx.execute({ sql: `INSERT INTO ${probeTable} (id, note) VALUES (?, ?)`, args: ["commit-me", "ok"] });
  await tx.commit();
}
const committed = (await dest.execute(`SELECT note FROM ${probeTable} WHERE id = 'commit-me'`)).rows[0];
assert(committed?.note === "ok", "transaction commit failed");

{
  const tx = await dest.transaction("write");
  try {
    await tx.execute({ sql: `INSERT INTO ${probeTable} (id, note) VALUES (?, ?)`, args: ["rollback-me", "nope"] });
    throw new Error("force-rollback");
  } catch (e) {
    if (e.message !== "force-rollback") throw e;
    await tx.rollback();
  }
}
const rolled = (await dest.execute(`SELECT id FROM ${probeTable} WHERE id = 'rollback-me'`)).rows[0];
assert(!rolled, "transaction rollback failed");
await dest.execute(`DROP TABLE IF EXISTS ${probeTable}`);

// Media path resolution
const mediaPaths = new Set();
for (const table of ["campaigns", "placements"]) {
  const cols = source.prepare(`PRAGMA table_info("${table}")`).all().map((c) => c.name);
  const pathCols = cols.filter((c) => /_path$/.test(c));
  if (!pathCols.length) continue;
  const rows = source.prepare(`SELECT ${pathCols.map((c) => `"${c}"`).join(",")} FROM "${table}"`).all();
  for (const row of rows) {
    for (const col of pathCols) {
      const v = row[col];
      if (typeof v === "string" && v && !/^https?:\/\//i.test(v)) mediaPaths.add(v);
    }
  }
}

const uploadsDir = path.join(root, "data", "uploads");
let present = 0;
let missing = [];
for (const rel of mediaPaths) {
  if (fs.existsSync(path.join(uploadsDir, rel))) present += 1;
  else missing.push(rel);
}

// App-level smoke: campaigns published, placements active, admin present
const published = (await dest.execute(`SELECT COUNT(*) AS c FROM campaigns WHERE status = 'published'`)).rows[0];
const activePlacements = (await dest.execute(`SELECT COUNT(*) AS c FROM placements WHERE active = 1`)).rows[0];
const admins = (await dest.execute(`SELECT email FROM admins`)).rows.map((r) => r.email);
const communities = (await dest.execute(`SELECT slug FROM communities ORDER BY sort_order`)).rows.map((r) => r.slug);

assert(Number(published.c) >= 1, "expected at least one published campaign");
assert(Number(activePlacements.c) >= 1, "expected active placements");
assert(admins.length >= 1, "expected admin accounts");

// Sample public slug + placement join
const sample = (
  await dest.execute(`
    SELECT c.slug, p.id AS placement_id, p.name, p.image_path
    FROM campaigns c
    JOIN placements p ON p.campaign_id = c.id
    WHERE c.status = 'published' AND p.active = 1
    LIMIT 1
  `)
).rows[0];
assert(sample?.slug, "published campaign+placement join failed");

source.close();
dest.close();

const report = {
  ok: true,
  sourcePath,
  targetUrl: targetUrl.startsWith("file:") ? targetUrl : "(remote)",
  sourceCounts,
  destCounts,
  transactions: { commit: true, rollback: true },
  media: {
    referencedLocalPaths: mediaPaths.size,
    filesPresent: present,
    missingCount: missing.length,
    missingSample: missing.slice(0, 10),
    blobTokenConfigured: Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim()),
  },
  app: {
    publishedCampaigns: Number(published.c),
    activePlacements: Number(activePlacements.c),
    adminEmails: admins,
    communitySlugs: communities,
    sampleSlug: sample.slug,
    samplePlacement: sample.name,
  },
};

console.log(JSON.stringify(report, null, 2));
if (missing.length) {
  console.error(`WARNING: ${missing.length} media paths missing from data/uploads (local files).`);
}
