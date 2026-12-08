import Database from "better-sqlite3";
import crypto from "crypto";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const db = new Database(path.join(root, "data", "last-stop-mail.sqlite"));

const stamp = new Date().toISOString();

const editions = [
  {
    slug: "edmonton-edition-01",
    name: "Edmonton — Edition 01",
    neighbourhood: "Edmonton",
    city: "Edmonton",
    eyebrow: "THE EDMONTON COMMUNITY EDITION",
    headline: "Your Neighbourhood Has Something Special for You.",
    summary: "Explore special offers and local businesses featured in your Edmonton edition.",
    communities: "Rosenthal, Secord, Webber Greens & Potter Greens",
    startsOn: "2025-01-01",
    endsOn: null,
  },
  {
    slug: "edmonton-edition-02",
    name: "Edmonton — Edition 02",
    neighbourhood: "Edmonton",
    city: "Edmonton",
    eyebrow: "THE EDMONTON COMMUNITY EDITION",
    headline: "Your Neighbourhood Has Something Special for You.",
    summary: "Explore special offers and local businesses featured in your Edmonton edition.",
    communities: "Glastonbury, The Grange, The Hamptons & Edgemont",
    startsOn: "2025-06-01",
    endsOn: null,
  },
];

const select = db.prepare("SELECT id, slug, status FROM campaigns WHERE slug = ?");
const insert = db.prepare(`
  INSERT INTO campaigns (
    id, slug, name, neighbourhood, eyebrow, headline, headline_b, summary, communities,
    cover_path, cover_mime, cover_width, cover_height,
    front_art_path, front_art_mime, front_art_width, front_art_height,
    back_art_path, back_art_mime, back_art_width, back_art_height, hotspots_json,
    status, city, distribution_qty, industries, participation_fee, show_upcoming,
    starts_on, ends_on, published_meta, dirty, created_at, updated_at, published_at
  ) VALUES (
    ?, ?, ?, ?, ?, ?, NULL, ?, ?,
    NULL, NULL, NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, NULL, NULL, NULL, NULL,
    'published', ?, '', '', '', 0,
    ?, ?, ?, 0, ?, ?, ?
  )
`);
const update = db.prepare(`
  UPDATE campaigns SET
    name = ?, neighbourhood = ?, eyebrow = ?, headline = ?, summary = ?, communities = ?,
    city = ?, starts_on = ?, ends_on = ?, status = 'published', published_meta = ?, dirty = 0,
    published_at = COALESCE(published_at, ?), updated_at = ?
  WHERE id = ?
`);

for (const edition of editions) {
  const meta = {
    name: edition.name,
    neighbourhood: edition.neighbourhood,
    eyebrow: edition.eyebrow,
    headline: edition.headline,
    summary: edition.summary,
    communities: edition.communities,
    startsOn: edition.startsOn,
    endsOn: edition.endsOn,
    headlineB: null,
    coverPath: null,
    coverMime: null,
    coverWidth: null,
    coverHeight: null,
    frontArtPath: null,
    frontArtMime: null,
    frontArtWidth: null,
    frontArtHeight: null,
    backArtPath: null,
    backArtMime: null,
    backArtWidth: null,
    backArtHeight: null,
    hotspotsJson: null,
  };
  const existing = select.get(edition.slug);
  if (existing) {
    update.run(
      edition.name,
      edition.neighbourhood,
      edition.eyebrow,
      edition.headline,
      edition.summary,
      edition.communities,
      edition.city,
      edition.startsOn,
      edition.endsOn,
      JSON.stringify(meta),
      stamp,
      stamp,
      existing.id,
    );
    console.log(`updated ${edition.slug}`);
  } else {
    insert.run(
      crypto.randomUUID(),
      edition.slug,
      edition.name,
      edition.neighbourhood,
      edition.eyebrow,
      edition.headline,
      edition.summary,
      edition.communities,
      edition.city,
      edition.startsOn,
      edition.endsOn,
      JSON.stringify(meta),
      stamp,
      stamp,
      stamp,
    );
    console.log(`created ${edition.slug}`);
  }
}

console.log(
  JSON.stringify(
    db
      .prepare("SELECT slug, name, neighbourhood, communities, status FROM campaigns WHERE slug LIKE 'edmonton-%' ORDER BY slug")
      .all(),
    null,
    2,
  ),
);
db.close();
