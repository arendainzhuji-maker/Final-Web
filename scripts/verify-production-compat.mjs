/** Production compatibility checks for Turso/libSQL, Node, and Tailwind. */
import { createClient } from "@libsql/client";
import fs from "fs";
import path from "path";

const root = process.cwd();

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function checkTailwind() {
  const twPath = path.join(root, "tailwind.config.ts");
  assert(fs.existsSync(twPath), "tailwind.config.ts missing");
  const tw = fs.readFileSync(twPath, "utf8");
  assert(/content\s*:/.test(tw), "tailwind content paths missing");
  assert(/blue:\s*"#255B39"/.test(tw), "brand blue token missing");
  assert(/navy:\s*"#202820"/.test(tw), "brand navy token missing");
}

async function checkLibsql() {
  const db = createClient({ url: "file::memory:" });
  await db.batch(
    [
      "CREATE TABLE IF NOT EXISTS probe (id INTEGER PRIMARY KEY)",
      "INSERT INTO probe(id) VALUES (1)",
    ],
    "write",
  );
  const row = (await db.execute("SELECT id FROM probe WHERE id = 1")).rows[0];
  db.close();
  assert(row?.id === 1, "libSQL read/write probe failed");
  return { localFile: true, remoteConfigured: Boolean(process.env.TURSO_DATABASE_URL || process.env.LIBSQL_URL) };
}

function checkDependencies() {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  assert(pkg.dependencies?.["@libsql/client"], "@libsql/client dependency missing");
  assert(pkg.dependencies?.["@vercel/blob"], "@vercel/blob dependency missing");
  assert(!pkg.dependencies?.["better-sqlite3"], "better-sqlite3 must not be a runtime dependency");
  return { libsql: pkg.dependencies["@libsql/client"], blob: pkg.dependencies["@vercel/blob"] };
}

function checkSwcLock() {
  const lock = fs.readFileSync(path.join(root, "package-lock.json"), "utf8");
  for (const name of [
    "@next/swc-linux-x64-gnu",
    "@next/swc-linux-x64-musl",
    "@next/swc-darwin-arm64",
    "@next/swc-win32-x64-msvc",
  ]) {
    assert(lock.includes(name), `package-lock missing ${name}`);
  }
}

function vercelAssessment() {
  return {
    localLibsqlOk: true,
    vercelPersistentDatabase: "Turso/libSQL",
    uploads: process.env.BLOB_READ_WRITE_TOKEN ? "Vercel Blob" : "local filesystem",
    recommendation: "Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN on Vercel.",
  };
}

const libsql = await checkLibsql();
checkTailwind();
const dependencies = checkDependencies();
checkSwcLock();
const assessment = vercelAssessment();

console.log(
  JSON.stringify(
    {
      ok: true,
      node: process.version,
      platform: process.platform,
      arch: process.arch,
      libsql,
      dependencies,
      assessment,
    },
    null,
    2,
  ),
);
