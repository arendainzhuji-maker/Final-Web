import { getDb, uploadDir } from "./db";
import { AppError } from "./errors";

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

function db() {
  const database = getDb();
  database.exec(`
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

export function listContent(kind?: ContentKind, publishedOnly = false) {
  const clauses = [];
  const args: string[] = [];
  if (kind) {
    clauses.push("kind = ?");
    args.push(kind);
  }
  if (publishedOnly) clauses.push("published = 1");
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db().prepare(`SELECT * FROM content_items ${where} ORDER BY sort_order, title`).all(...args) as Row[];
  return rows.map(toItem);
}

export function saveContent(input: {
  id?: string;
  kind: ContentKind;
  title: string;
  subtitle: string;
  body: string;
  meta: Record<string, string>;
  published: boolean;
  sortOrder: number;
}) {
  const database = db();
  const stamp = new Date().toISOString();
  const meta = JSON.stringify(input.meta);
  if (input.id) {
    const current = database.prepare("SELECT id FROM content_items WHERE id = ?").get(input.id);
    if (!current) throw new AppError("That item was not found.", 404);
    database
      .prepare(
        `UPDATE content_items
         SET kind = ?, title = ?, subtitle = ?, body = ?, meta = ?, published = ?, sort_order = ?, updated_at = ?
         WHERE id = ?`,
      )
      .run(input.kind, input.title.trim(), input.subtitle.trim(), input.body.trim(), meta, input.published ? 1 : 0, input.sortOrder, stamp, input.id);
    return input.id;
  }
  const id = crypto.randomUUID();
  database
    .prepare(
      `INSERT INTO content_items
        (id, kind, title, subtitle, body, meta, published, sort_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(id, input.kind, input.title.trim(), input.subtitle.trim(), input.body.trim(), meta, input.published ? 1 : 0, input.sortOrder, stamp, stamp);
  return id;
}

export function deleteContent(id: string) {
  const row = db().prepare("SELECT image_path FROM content_items WHERE id = ?").get(id) as { image_path: string | null } | undefined;
  if (!row) throw new AppError("That item was not found.", 404);
  db().prepare("DELETE FROM content_items WHERE id = ?").run(id);
  return row.image_path;
}

export function attachContentImage(id: string, filename: string, mime: string) {
  const current = db().prepare("SELECT id FROM content_items WHERE id = ?").get(id);
  if (!current) throw new AppError("That item was not found.", 404);
  db().prepare("UPDATE content_items SET image_path = ?, image_mime = ?, updated_at = ? WHERE id = ?").run(filename, mime, new Date().toISOString(), id);
}

export function attachContentMetaImage(id: string, role: "back" | "photo", filename: string) {
  const row = db().prepare("SELECT id, meta FROM content_items WHERE id = ?").get(id) as { id: string; meta: string } | undefined;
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
  db()
    .prepare("UPDATE content_items SET meta = ?, updated_at = ? WHERE id = ?")
    .run(JSON.stringify(meta), new Date().toISOString(), id);
}

export function contentUploadDir() {
  return uploadDir();
}
