/**
 * Sync last-stop-mail → Final-Web while preserving .git and excluding secrets/data.
 */
import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";

const src = process.cwd();
const dest = process.argv[2] || "C:\\Users\\zhuji\\OneDrive\\Documents\\GitHub\\Final-Web";

if (!fs.existsSync(dest) || !fs.existsSync(path.join(dest, ".git"))) {
  console.error(`Final-Web git repo not found at ${dest}`);
  process.exit(1);
}

const excludeDirs = new Set([
  ".git",
  ".next",
  "node_modules",
  "data",
  "backups",
  ".vercel",
  ".compat-check",
  ".launch-checkpoints",
  "agent-transcripts",
]);

const excludeFiles = new Set([
  ".env.local",
  ".env.migrate",
  ".env.vercel",
  ".env.oidc",
  "tsconfig.tsbuildinfo",
  "logs-start.txt",
  "tmp-ad-check.webp",
  "tmp-check.webp",
  "scripts/_final-web-diff.json",
]);

const legacyDelete = [
  "Procfile",
  "globals.css",
  "public/app.js",
  "public/index.html",
  "public/privacy.html",
  "public/styles.css",
  "public/robots.txt",
  "public/sitemap.xml",
  "public/images/PLACE-CAMPAIGN-HERE.txt",
  "public/images/PLACE-HERO-HERE.txt",
  "public/images/PLACE-LOGO-HERE.txt",
  "public/images/campaign-postcard.png",
  "public/images/founder-zhuji.png",
  "public/images/hero-postcard.png",
  "scripts/deploy-check.js",
  "server.js",
];

function shouldSkip(rel) {
  const parts = rel.split(/[/\\]/);
  if (parts.some((p) => excludeDirs.has(p))) return true;
  if (excludeFiles.has(parts[parts.length - 1])) return true;
  if (parts[parts.length - 1].startsWith(".env") && parts[parts.length - 1] !== ".env.example") return true;
  if (/\.(sqlite|sqlite-wal|sqlite-shm)$/i.test(rel)) return true;
  return false;
}

function walk(dir, base = dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    const rel = path.relative(base, full).replace(/\\/g, "/");
    if (shouldSkip(rel)) continue;
    if (ent.isDirectory()) walk(full, base, out);
    else out.push(rel);
  }
  return out;
}

const files = walk(src);
let copied = 0;
for (const rel of files) {
  const from = path.join(src, rel);
  const to = path.join(dest, rel);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
  copied += 1;
}

let deleted = 0;
for (const rel of legacyDelete) {
  const full = path.join(dest, rel);
  if (fs.existsSync(full)) {
    fs.rmSync(full, { force: true });
    deleted += 1;
  }
}

// Ensure secrets never commit
const gitignorePath = path.join(dest, ".gitignore");
let gi = fs.existsSync(gitignorePath) ? fs.readFileSync(gitignorePath, "utf8") : "";
const mustIgnore = [".env.local", ".env.migrate", ".env.vercel", ".env.oidc", ".env*.local", "data/", "backups/", ".vercel", "node_modules/", ".next/"];
for (const line of mustIgnore) {
  if (!gi.split(/\r?\n/).includes(line)) gi += (gi.endsWith("\n") || !gi ? "" : "\n") + line + "\n";
}
fs.writeFileSync(gitignorePath, gi);

console.log(JSON.stringify({ ok: true, dest, copied, deletedLegacy: deleted }, null, 2));
