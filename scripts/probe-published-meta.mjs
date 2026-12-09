import { createClient } from "@libsql/client";
import { loadEnvFile } from "./load-migrate-env.mjs";

loadEnvFile(".env.migrate");
const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const rows = await db.execute(`SELECT slug, name, status, cover_path, front_art_path, back_art_path, published_meta FROM campaigns`);
for (const row of rows.rows) {
  let meta = null;
  try {
    meta = row.published_meta ? JSON.parse(String(row.published_meta)) : null;
  } catch {
    meta = { parseError: true };
  }
  console.log(
    JSON.stringify(
      {
        slug: row.slug,
        status: row.status,
        cover: row.cover_path,
        front: row.front_art_path,
        metaCover: meta?.coverPath || null,
        metaFront: meta?.frontArtPath || null,
        metaBack: meta?.backArtPath || null,
      },
      null,
      2,
    ),
  );
}
db.close();
