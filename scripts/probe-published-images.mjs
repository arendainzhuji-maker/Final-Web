import { createClient } from "@libsql/client";
import { loadEnvFile } from "./load-migrate-env.mjs";

loadEnvFile(".env.migrate");
const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const camp = (await db.execute(`SELECT id FROM campaigns WHERE slug = 'st-albert-december-2026'`)).rows[0];
const rows = await db.execute({
  sql: `SELECT name, image_path, original_filename, published_json FROM placements WHERE campaign_id = ? LIMIT 3`,
  args: [camp.id],
});
for (const row of rows.rows) {
  let pub = null;
  try {
    pub = JSON.parse(String(row.published_json || "null"));
  } catch {
    pub = { error: true };
  }
  console.log(
    JSON.stringify(
      {
        name: row.name,
        livePath: String(row.image_path || "").slice(0, 100),
        original: row.original_filename,
        pubImagePath: String(pub?.imagePath || "").slice(0, 100),
        pubOriginal: pub?.originalFilename,
      },
      null,
      2,
    ),
  );
}
db.close();
