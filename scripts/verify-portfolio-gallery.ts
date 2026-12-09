import fs from "node:fs";
import { loadPortfolioGallery } from "../src/lib/load-portfolio";
import { resetSqlClient } from "../src/lib/sql";

function loadEnvFile(filePath: string) {
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    if (value && value !== "[SENSITIVE]") process.env[key] = value;
  }
}

loadEnvFile(".env.migrate");
resetSqlClient();

async function main() {
  const projects = await loadPortfolioGallery();
  const summary = projects.map((p) => ({
    title: p.title,
    status: p.status,
    source: p.source,
    hasArt: Boolean(p.frontImage || p.backImage),
    frontIsProxied: Boolean(p.frontImage?.startsWith("/api/media/")),
    city: p.city,
  }));
  const titles = summary.map((p) => p.title.toLowerCase());
  const checks = {
    count: projects.length,
    hasCalgary: titles.some((t) => t.includes("calgary")),
    hasEdmonton01: titles.some((t) => t.includes("edmonton") && t.includes("01")),
    hasEdmonton02: titles.some((t) => t.includes("edmonton") && t.includes("02")),
    hasStAlbert: titles.some((t) => t.includes("st. albert") || t.includes("st albert")),
    calgaryInProgress: summary.some((p) => /calgary/i.test(p.title) && p.status === "In Progress"),
    calgaryComingSoonArt: summary.some((p) => /calgary/i.test(p.title) && !p.hasArt),
    noDemo: summary.every((p) => !/demo|showcase/i.test(p.title)),
  };
  const ok =
    checks.count >= 4 &&
    checks.hasCalgary &&
    checks.hasEdmonton01 &&
    checks.hasEdmonton02 &&
    checks.hasStAlbert &&
    checks.calgaryInProgress &&
    checks.calgaryComingSoonArt &&
    checks.noDemo;
  console.log(JSON.stringify({ ok, checks, summary }, null, 2));
  resetSqlClient();
  if (!ok) process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
