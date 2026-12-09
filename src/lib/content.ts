import { getDb } from "./db";
import { AppError } from "./errors";
import { uploadDir } from "./storage";

export type ContentKind = "price" | "project" | "showcase" | "team" | "trust";

export type ContentItem = {
  id: string;
  kind: ContentKind;
  title: string;
  subtitle: string;
  body: string;
  meta: Record<string, string>;
  imagePath: string | null;
  imageMime: string | null;
  published: boolean;
  sortOrder: number;
};

type Row = {
  id: string;
  kind: ContentKind;
  title: string;
  subtitle: string;
  body: string;
  meta: string;
  image_path: string | null;
  image_mime: string | null;
  published: number;
  sort_order: number;
};

async function db() {
  const database = await getDb();
  await database.exec(`
    CREATE TABLE IF NOT EXISTS content_items (
      id TEXT PRIMARY KEY,
      kind TEXT NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      body TEXT NOT NULL DEFAULT '',
      meta TEXT NOT NULL DEFAULT '{}',
      image_path TEXT,
      image_mime TEXT,
      published INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
  return database;
}

function parseMeta(value: string) {
  try {
    const parsed = JSON.parse(value) as Record<string, string>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function toItem(row: Row): ContentItem {
  return {
    id: row.id,
    kind: row.kind,
    title: row.title,
    subtitle: row.subtitle,
    body: row.body,
    meta: parseMeta(row.meta),
    imagePath: row.image_path,
    imageMime: row.image_mime,
    published: row.published === 1,
    sortOrder: row.sort_order,
  };
}

export async function listContent(kind?: ContentKind, publishedOnly = false) {
  const clauses = [];
  const args: string[] = [];
  if (kind) {
    clauses.push("kind = ?");
    args.push(kind);
  }
  if (publishedOnly) clauses.push("published = 1");
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = await (await db()).prepare(`SELECT * FROM content_items ${where} ORDER BY sort_order, title`).all<Row>(...args);
  return rows.map(toItem);
}

export async function saveContent(input: {
  id?: string;
  kind: ContentKind;
  title: string;
  subtitle: string;
  body: string;
  meta: Record<string, string>;
  published: boolean;
  sortOrder: number;
}) {
  const database = await db();
  const stamp = new Date().toISOString();
  const meta = JSON.stringify(input.meta);
  if (input.id) {
    const current = await database.prepare("SELECT id FROM content_items WHERE id = ?").get(input.id);
    if (!current) throw new AppError("That item was not found.", 404);
    await database
      .prepare(
        `UPDATE content_items
         SET kind = ?, title = ?, subtitle = ?, body = ?, meta = ?, published = ?, sort_order = ?, updated_at = ?
         WHERE id = ?`,
      )
      .run(input.kind, input.title.trim(), input.subtitle.trim(), input.body.trim(), meta, input.published ? 1 : 0, input.sortOrder, stamp, input.id);
    return input.id;
  }
  const id = crypto.randomUUID();
  await database
    .prepare(
      `INSERT INTO content_items
        (id, kind, title, subtitle, body, meta, published, sort_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(id, input.kind, input.title.trim(), input.subtitle.trim(), input.body.trim(), meta, input.published ? 1 : 0, input.sortOrder, stamp, stamp);
  return id;
}

export async function deleteContent(id: string) {
  const database = await db();
  const row = await database.prepare("SELECT image_path FROM content_items WHERE id = ?").get<{ image_path: string | null }>(id);
  if (!row) throw new AppError("That item was not found.", 404);
  await database.prepare("DELETE FROM content_items WHERE id = ?").run(id);
  return row.image_path;
}

export async function attachContentImage(id: string, filename: string, mime: string) {
  const database = await db();
  const current = await database.prepare("SELECT id FROM content_items WHERE id = ?").get(id);
  if (!current) throw new AppError("That item was not found.", 404);
  await database.prepare("UPDATE content_items SET image_path = ?, image_mime = ?, updated_at = ? WHERE id = ?").run(filename, mime, new Date().toISOString(), id);
}

export async function attachContentMetaImage(id: string, role: "back" | "photo", filename: string) {
  const database = await db();
  const row = await database.prepare("SELECT id, meta FROM content_items WHERE id = ?").get<{ id: string; meta: string }>(id);
  if (!row) throw new AppError("That item was not found.", 404);
  let meta: Record<string, string> = {};
  try {
    meta = JSON.parse(row.meta || "{}") as Record<string, string>;
  } catch {
    meta = {};
  }
  if (role === "back") {
    meta.backImage = filename;
  } else {
    const photos = String(meta.photos || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    photos.push(filename);
    meta.photos = photos.join(",");
  }
  await database
    .prepare("UPDATE content_items SET meta = ?, updated_at = ? WHERE id = ?")
    .run(JSON.stringify(meta), new Date().toISOString(), id);
}

export function contentUploadDir() {
  return uploadDir();
}
