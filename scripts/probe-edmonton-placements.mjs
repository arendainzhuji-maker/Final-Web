import { createClient } from "@libsql/client";
import { loadEnvFile } from "./load-migrate-env.mjs";

loadEnvFile(".env.migrate");
const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

for (const slug of ["edmonton-edition-01", "edmonton-edition-02", "st-albert-december-2026"]) {
  const camp = (await db.execute({ sql: `SELECT id, published_meta FROM campaigns WHERE slug = ?`, args: [slug] })).rows[0];
  if (!camp) {
    console.log(slug, "MISSING");
    continue;
  }
  const places = await db.execute({
    sql: `SELECT id, name, active, image_path, substr(published_json,1,180) AS pub FROM placements WHERE campaign_id = ? ORDER BY position`,
    args: [camp.id],
  });
  console.log(
    "\n===",
    slug,
    "placements=",
    places.rows.length,
    "meta=",
    String(camp.published_meta || "").slice(0, 120),
  );
  for (const row of places.rows.slice(0, 5)) {
    let pubImage = null;
    try {
      pubImage = row.pub ? JSON.parse(String(row.pub) + (String(row.pub).endsWith("}") ? "" : '"}')) : null;
    } catch {
      /* truncated */
    }
    console.log({
      name: row.name,
      active: Number(row.active),
      image: String(row.image_path || "").slice(0, 70),
      pubHasImagePath: /"imagePath":"https?:/.test(String(row.pub || "")) || /"imagePath":"[^"]+\.(png|jpg|svg|webp)/i.test(String(row.pub || "")),
    });
  }
}

// Counts of image_path populated regardless of active
const counts = await db.execute(`
  SELECT c.slug,
    SUM(CASE WHEN p.image_path IS NOT NULL AND p.image_path != '' THEN 1 ELSE 0 END) AS path_n,
    SUM(CASE WHEN p.published_json LIKE '%imagePath%http%' OR p.published_json LIKE '%.png%' OR p.published_json LIKE '%.svg%' THEN 1 ELSE 0 END) AS pub_n
  FROM campaigns c
  LEFT JOIN placements p ON p.campaign_id = c.id
  GROUP BY c.slug
`);
console.log("\nCOUNTS", JSON.stringify(counts.rows, null, 2));
db.close();
