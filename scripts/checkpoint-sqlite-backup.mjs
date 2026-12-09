/**
 * Checkpoint WAL into a verified SQLite backup and run integrity_check.
 * Usage: node scripts/checkpoint-sqlite-backup.mjs [source.sqlite]
 */
import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

const root = process.cwd();
const sourceArg = process.argv[2];
const source = path.resolve(root, sourceArg || path.join("data", "last-stop-mail.sqlite"));

if (!fs.existsSync(source)) {
  console.error(`Source DB not found: ${source}`);
  process.exit(1);
}

const stamp = new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);
const backupsDir = path.join(root, "backups");
fs.mkdirSync(backupsDir, { recursive: true });
const verifiedPath = path.join(backupsDir, `last-stop-mail-verified-${stamp}.sqlite`);

const db = new Database(source);
db.pragma("journal_mode = WAL");
const checkpoint = db.pragma("wal_checkpoint(TRUNCATE)");
const integrity = db.pragma("integrity_check");
const quick = db.pragma("quick_check");

const ok =
  Array.isArray(integrity) &&
  integrity.length === 1 &&
  (integrity[0].integrity_check === "ok" || integrity[0] === "ok" || Object.values(integrity[0])[0] === "ok");

const quickOk =
  Array.isArray(quick) &&
  quick.length === 1 &&
  (quick[0].quick_check === "ok" || quick[0] === "ok" || Object.values(quick[0])[0] === "ok");

if (!ok || !quickOk) {
  console.error("Integrity check failed:", { integrity, quick, checkpoint });
  db.close();
  process.exit(1);
}

await db.backup(verifiedPath);
db.close();

// Re-open verified copy alone (no WAL) and confirm.
const verified = new Database(verifiedPath, { readonly: true, fileMustExist: true });
const verifiedIntegrity = verified.pragma("integrity_check");
const tables = verified
  .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
  .all()
  .map((r) => r.name);

const counts = {};
for (const table of tables) {
  counts[table] = verified.prepare(`SELECT COUNT(*) AS c FROM "${table}"`).get().c;
}
verified.close();

const verifiedOk =
  Array.isArray(verifiedIntegrity) &&
  verifiedIntegrity.length === 1 &&
  (verifiedIntegrity[0].integrity_check === "ok" ||
    verifiedIntegrity[0] === "ok" ||
    Object.values(verifiedIntegrity[0])[0] === "ok");

if (!verifiedOk) {
  console.error("Verified backup failed integrity_check:", verifiedIntegrity);
  process.exit(1);
}

const walBeside = `${source}-wal`;
const walSize = fs.existsSync(walBeside) ? fs.statSync(walBeside).size : 0;

console.log(
  JSON.stringify(
    {
      ok: true,
      source,
      verifiedPath,
      checkpoint,
      integrity: "ok",
      quick_check: "ok",
      sourceWalBytesAfterCheckpoint: walSize,
      tables,
      counts,
    },
    null,
    2,
  ),
);
