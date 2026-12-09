import fs from "fs";
import path from "path";

const treePath =
  process.argv[2] ||
  "C:/Users/zhuji/.cursor/projects/c-Users-zhuji-Projects-last-stop-mail/agent-tools/d8b4ff12-4355-419f-a0bd-98cda94ffdea.txt";
const root = process.cwd();
const tree = JSON.parse(fs.readFileSync(treePath, "utf8"));
const remote = new Set((tree.tree || []).filter((t) => t.type === "blob").map((t) => t.path.replace(/\\/g, "/")));

const skipDirs = new Set([".next", "node_modules", ".git", "data", "backups", ".compat-check", "agent-transcripts"]);

function walk(dir, base = root, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skipDirs.has(ent.name)) continue;
    const full = path.join(dir, ent.name);
    const rel = path.relative(base, full).replace(/\\/g, "/");
    if (ent.isDirectory()) walk(full, base, out);
    else out.push(rel);
  }
  return out;
}

const local = walk(root);
const localSet = new Set(local);
const added = local.filter((p) => !remote.has(p)).sort();
const deleted = [...remote]
  .filter((p) => !localSet.has(p) && !p.startsWith("data/") && !p.startsWith(".next/") && !p.startsWith("backups/"))
  .sort();

// Files that exist remotely and locally and are migration-related or commonly touched
const migrationGlobs = [
  /^package(-lock)?\.json$/,
  /^\.env\.example$/,
  /^\.nvmrc$/,
  /^next\.config\./,
  /^tailwind\.config\./,
  /^src\//,
  /^scripts\//,
  /^docs\//,
  /^public\//,
];

function isInteresting(p) {
  return migrationGlobs.some((re) => re.test(p));
}

const both = local.filter((p) => remote.has(p) && isInteresting(p)).sort();

console.log(
  JSON.stringify(
    {
      remoteCount: remote.size,
      localCount: local.length,
      added,
      deleted,
      possiblyModifiedCandidates: both,
    },
    null,
    2,
  ),
);
