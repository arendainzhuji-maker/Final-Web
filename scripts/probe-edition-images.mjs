import { createClient } from "@libsql/client";
import { loadEnvFile } from "./load-migrate-env.mjs";

loadEnvFile(".env.migrate");
const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const rows = await db.execute(`
  SELECT c.slug, c.name, c.status,
         COUNT(p.id) AS placements,
         SUM(CASE WHEN p.image_path IS NOT NULL AND p.image_path != '' THEN 1 ELSE 0 END) AS with_image,
         MIN(p.image_path) AS sample_image
  FROM campaigns c
  LEFT JOIN placements p ON p.campaign_id = c.id AND p.active = 1
  GROUP BY c.id
  ORDER BY c.name
`);

console.log(
  JSON.stringify(
    rows.rows.map((r) => ({
      slug: r.slug,
      status: r.status,
      placements: Number(r.placements),
      withImage: Number(r.with_image),
      sample: String(r.sample_image || "").slice(0, 90),
      isBlob: /^https?:/i.test(String(r.sample_image || "")),
    })),
    null,
    2,
  ),
);
db.close();
