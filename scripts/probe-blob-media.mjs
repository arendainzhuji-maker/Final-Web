import { createClient } from "@libsql/client";
import { get } from "@vercel/blob";
import { loadEnvFile } from "./load-migrate-env.mjs";

loadEnvFile(".env.migrate");
const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});
const row = (await db.execute("SELECT image_path FROM placements WHERE image_path LIKE 'http%' LIMIT 1")).rows[0];
const result = await get(row.image_path, {
  access: "private",
  token: process.env.BLOB_READ_WRITE_TOKEN,
});
console.log(
  JSON.stringify({
    ok: Boolean(result?.stream),
    host: new URL(row.image_path).host,
  }),
);
db.close();
