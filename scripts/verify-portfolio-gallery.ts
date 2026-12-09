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
    sortKey: p.sortKey,
    date: p.date,
    city: p.city,
    neighbourhoods: p.neighbourhoods,
    description: p.description,
    hasArt: Boolean(p.frontImage || p.backImage),
    genericDescription: /explore special offers/i.test(p.description),
  }));
  const titles = summary.map((p) => p.title.toLowerCase());
  const statuses = Object.fromEntries(summary.map((p) => [p.title, p.status]));
  const sortKeys = summary.map((p) => p.sortKey).filter(Boolean);
  const sortedNewestFirst = sortKeys.every((key, index) => index === 0 || sortKeys[index - 1]! >= key);
  const checks = {
    count: projects.length,
    hasCalgary: titles.some((t) => t.includes("calgary")),
    hasEdmonton01: titles.some((t) => t.includes("edmonton") && t.includes("01")),
    hasEdmonton02: titles.some((t) => t.includes("edmonton") && t.includes("02")),
    hasStAlbert: titles.some((t) => t.includes("st. albert") || t.includes("st albert")),
    calgaryInDevelopment: summary.some((p) => /calgary/i.test(p.title) && p.status === "In Development"),
    stAlbertInProgress: summary.some((p) => /st\.? albert/i.test(p.title) && p.status === "In Progress"),
    edmontonPast: summary.filter((p) => /edmonton/i.test(p.title)).every((p) => p.status === "Past Project"),
    noGenericDescriptions: summary.every((p) => !p.genericDescription),
    newestFirst: sortedNewestFirst,
    noDemo: summary.every((p) => !/demo|showcase/i.test(p.title)),
  };
  const ok = Object.values(checks).every((value) => value === true || (typeof value === "number" && value >= 4));
  console.log(JSON.stringify({ ok, checks, statuses, summary }, null, 2));
  resetSqlClient();
  if (!ok) process.exit(1);
}

main().catch((error) => {
  console.error(error);
  resetSqlClient();
  process.exit(1);
});
