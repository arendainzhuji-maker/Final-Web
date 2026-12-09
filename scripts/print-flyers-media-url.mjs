import { createClient } from "@libsql/client";
import { loadEnvFile } from "./load-migrate-env.mjs";

loadEnvFile(".env.migrate");
const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});
const rows = (await db.execute(`SELECT title, image_path FROM content_items WHERE image_path LIKE '%printing-%' ORDER BY title`)).rows;
for (const row of rows) {
  const path = String(row.image_path);
  console.log(`${row.title}\t/api/media/${encodeURIComponent(path)}`);
}
db.close();
