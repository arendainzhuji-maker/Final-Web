import { createClient } from "@libsql/client";
import { loadEnvFile } from "./load-migrate-env.mjs";

loadEnvFile(".env.migrate");
const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const camps = await db.execute(
  `SELECT id, slug, name, status, show_upcoming, city, neighbourhood,
          cover_path, front_art_path, back_art_path, starts_on, ends_on
   FROM campaigns ORDER BY name`,
);
console.log(
  "CAMPAIGNS",
  JSON.stringify(
    camps.rows.map((r) => ({
      slug: r.slug,
      name: r.name,
      status: r.status,
      upcoming: Number(r.show_upcoming),
      city: r.city,
      cover: String(r.cover_path || "").slice(0, 80),
      front: String(r.front_art_path || "").slice(0, 80),
    })),
    null,
    2,
  ),
);

const content = await db.execute(
  `SELECT id, kind, title, published, image_path, meta, sort_order
   FROM content_items WHERE kind = 'project' ORDER BY sort_order, title`,
);
console.log(
  "PROJECT_CONTENT",
  JSON.stringify(
    content.rows.map((r) => ({
      id: r.id,
      title: r.title,
      published: Number(r.published),
      image: String(r.image_path || "").slice(0, 100),
      meta: String(r.meta || "").slice(0, 200),
    })),
    null,
    2,
  ),
);

const allContent = await db.execute(`SELECT kind, COUNT(*) AS c FROM content_items GROUP BY kind`);
console.log("CONTENT_COUNTS", JSON.stringify(allContent.rows, null, 2));

db.close();
