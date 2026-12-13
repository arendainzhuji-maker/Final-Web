import fs from "fs";
import path from "path";
import { hashPassword } from "./auth";
import { getSqlDatabase, type SqlDatabase } from "./sql";
import { resolveMediaPath, saveUploadBytes, uploadDir } from "./storage";
import { communitySlugFor, editionHref, isExampleDestination } from "./communities";
import { defaultEdition, POSITIONS } from "./config";
import { AppError } from "./errors";
import { editionIsCurrent, edmontonInstant, todayInEdmonton } from "./format";
import { isSafeHttpUrl } from "./http";
import { assignRotatedOrder, ensureRotationTable, peekRotation } from "./db-rotation";
import { placeholderSvg } from "./placeholders";
import { logCaughtError } from "./server-log";
import { isTemporarilyHiddenAdvertiser } from "./public-visibility";
import { clearVariantsFor } from "./variants";
import {
  clampOverlay,
  clampPercent,
  heroStyleOf,
  isPlaceholderArtwork,
  profileCtaOf,
  sanitizeHexColor,
} from "./profile-appearance";
import { slugify } from "./slug";
import type {
  Analytics,
  CampaignSummary,
  CommunityRecord,
  EditorCampaign,
  EditorPlacement,
  InquiryRow,
  PublicAd,
  PublicCampaign,
  SubscriberRow,
  UpcomingProject,
} from "./types";

type CampaignRow = {
  id: string;
  slug: string;
  name: string;
  neighbourhood: string;
  eyebrow: string;
  headline: string;
  headline_b: string | null;
  summary: string;
  communities: string;
  cover_path: string | null;
  cover_mime: string | null;
  cover_width: number | null;
  cover_height: number | null;
  front_art_path: string | null;
  front_art_mime: string | null;
  front_art_width: number | null;
  front_art_height: number | null;
  back_art_path: string | null;
  back_art_mime: string | null;
  back_art_width: number | null;
  back_art_height: number | null;
  hotspots_json: string | null;
  status: "draft" | "published" | "archived";
  city: string | null;
  distribution_qty: string | null;
  industries: string | null;
  participation_fee: string | null;
  show_upcoming: number | null;
  starts_on: string | null;
  ends_on: string | null;
  published_meta: string | null;
  dirty: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
};

type PlacementRow = {
  id: string;
  campaign_id: string;
  position: number;
  side: "front" | "back";
  name: string;
  category: string;
  destination_url: string;
  image_path: string | null;
  image_mime: string | null;
  image_width: number | null;
  image_height: number | null;
  original_filename: string | null;
  active: number;
  offer_expires_on: string | null;
  offer_starts_on: string | null;
  description: string | null;
  offer_headline: string | null;
  offer_details: string | null;
  offer_instructions: string | null;
  offer_code: string | null;
  offer_terms: string | null;
  offer_cta: string | null;
  offer_booking_url: string | null;
  offer_redemption: string | null;
  exclusive_kind: string | null;
  contact_email: string | null;
  phone: string | null;
  logo_path: string | null;
  logo_mime: string | null;
  instagram: string | null;
  facebook: string | null;
  services: string | null;
  hero_style: string | null;
  hero_image_path: string | null;
  hero_image_mime: string | null;
  hero_focal_x: number | null;
  hero_focal_y: number | null;
  hero_overlay: number | null;
  brand_primary: string | null;
  brand_secondary: string | null;
  brand_text: string | null;
  profile_primary_cta: string | null;
  profile_secondary_cta: string | null;
  profile_primary_label: string | null;
  profile_secondary_label: string | null;
  tagline: string | null;
  ad_units: number | null;
  published_json: string | null;
  dirty: number;
  created_at: string;
  updated_at: string;
};

type Snapshot = {
  name: string;
  category: string;
  destinationUrl: string;
  imagePath: string | null;
  imageMime: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  originalFilename: string | null;
  position: number;
  side: "front" | "back";
  active: boolean;
  offerExpiresOn: string | null;
  description: string | null;
  offerHeadline: string | null;
  offerDetails: string | null;
  offerInstructions: string | null;
  offerCode: string | null;
  offerTerms: string | null;
  offerCta: string | null;
  offerBookingUrl: string | null;
  offerRedemption: string | null;
  exclusiveKind: "edition" | "resident" | null;
  phone: string | null;
  contactEmail: string | null;
  offerStartsOn: string | null;
  logoPath: string | null;
  logoMime: string | null;
  instagram: string | null;
  facebook: string | null;
  services: string | null;
  heroStyle: string | null;
  heroImagePath: string | null;
  heroImageMime: string | null;
  heroFocalX: number | null;
  heroFocalY: number | null;
  heroOverlay: number | null;
  brandPrimary: string | null;
  brandSecondary: string | null;
  brandText: string | null;
  profilePrimaryCta: string | null;
  profileSecondaryCta: string | null;
  profilePrimaryLabel: string | null;
  profileSecondaryLabel: string | null;
  tagline: string | null;
  adUnits: number | null;
};

type Meta = {
  name: string;
  neighbourhood: string;
  eyebrow: string;
  headline: string;
  summary: string;
  communities: string;
  startsOn: string | null;
  endsOn: string | null;
  headlineB: string | null;
  coverPath: string | null;
  coverMime: string | null;
  coverWidth: number | null;
  coverHeight: number | null;
  frontArtPath: string | null;
  frontArtMime: string | null;
  frontArtWidth: number | null;
  frontArtHeight: number | null;
  backArtPath: string | null;
  backArtMime: string | null;
  backArtWidth: number | null;
  backArtHeight: number | null;
  hotspotsJson: string | null;
};

const globalDb = globalThis as unknown as { lsmDbInit?: Promise<void> };

function dataDir() {
  const configured = process.env.DATA_DIR?.trim();
  if (configured) return path.resolve(configured);
  return path.join(process.cwd(), "data");
}

function now() {
  return new Date().toISOString();
}

function sideFor(position: number): "front" | "back" {
  return position <= Math.ceil(POSITIONS / 2) ? "front" : "back";
}

function snapshot(row: PlacementRow): Snapshot {
  return {
    name: row.name,
    category: row.category,
    destinationUrl: row.destination_url,
    imagePath: row.image_path,
    imageMime: row.image_mime,
    imageWidth: row.image_width,
    imageHeight: row.image_height,
    originalFilename: row.original_filename,
    position: row.position,
    side: row.side,
    active: row.active === 1,
    offerExpiresOn: row.offer_expires_on,
    description: row.description,
    offerHeadline: row.offer_headline,
    offerDetails: row.offer_details,
    offerInstructions: row.offer_instructions,
    offerCode: row.offer_code,
    offerTerms: row.offer_terms,
    offerCta: row.offer_cta,
    offerBookingUrl: row.offer_booking_url,
    offerRedemption: row.offer_redemption,
    exclusiveKind: row.exclusive_kind === "edition" || row.exclusive_kind === "resident" ? row.exclusive_kind : null,
    phone: row.phone,
    contactEmail: row.contact_email,
    offerStartsOn: row.offer_starts_on,
    logoPath: row.logo_path,
    logoMime: row.logo_mime,
    instagram: row.instagram,
    facebook: row.facebook,
    services: row.services,
    heroStyle: row.hero_style,
    heroImagePath: row.hero_image_path,
    heroImageMime: row.hero_image_mime,
    heroFocalX: row.hero_focal_x,
    heroFocalY: row.hero_focal_y,
    heroOverlay: row.hero_overlay,
    brandPrimary: row.brand_primary,
    brandSecondary: row.brand_secondary,
    brandText: row.brand_text,
    profilePrimaryCta: row.profile_primary_cta,
    profileSecondaryCta: row.profile_secondary_cta,
    profilePrimaryLabel: row.profile_primary_label,
    profileSecondaryLabel: row.profile_secondary_label,
    tagline: row.tagline,
    adUnits: row.ad_units,
  };
}

function metaOf(row: CampaignRow): Meta {
  return {
    name: row.name,
    neighbourhood: row.neighbourhood,
    eyebrow: row.eyebrow,
    headline: row.headline,
    summary: row.summary,
    communities: row.communities,
    startsOn: row.starts_on,
    endsOn: row.ends_on,
    headlineB: row.headline_b,
    coverPath: row.cover_path,
    coverMime: row.cover_mime,
    coverWidth: row.cover_width,
    coverHeight: row.cover_height,
    frontArtPath: row.front_art_path,
    frontArtMime: row.front_art_mime,
    frontArtWidth: row.front_art_width,
    frontArtHeight: row.front_art_height,
    backArtPath: row.back_art_path,
    backArtMime: row.back_art_mime,
    backArtWidth: row.back_art_width,
    backArtHeight: row.back_art_height,
    hotspotsJson: row.hotspots_json,
  };
}

function toEditorCampaign(row: CampaignRow): EditorCampaign {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    neighbourhood: row.neighbourhood,
    eyebrow: row.eyebrow,
    headline: row.headline,
    summary: row.summary,
    communities: row.communities,
    status: row.status,
    startsOn: row.starts_on || "",
    endsOn: row.ends_on || "",
    headlineB: row.headline_b || "",
    city: row.city || "",
    distributionQty: row.distribution_qty || "",
    industries: row.industries || "",
    participationFee: row.participation_fee || "",
    showUpcoming: row.show_upcoming === 1,
    coverPath: row.cover_path,
    coverMime: row.cover_mime,
    coverWidth: row.cover_width,
    coverHeight: row.cover_height,
    frontArtPath: row.front_art_path,
    frontArtMime: row.front_art_mime,
    frontArtWidth: row.front_art_width,
    frontArtHeight: row.front_art_height,
    backArtPath: row.back_art_path,
    backArtMime: row.back_art_mime,
    backArtWidth: row.back_art_width,
    backArtHeight: row.back_art_height,
    hotspotsJson: row.hotspots_json || "",
    dirty: row.dirty === 1,
    publishedAt: row.published_at,
  };
}

const offerCtas = ["claim", "call", "quote", "book", "website", "shop", "tickets", "code"] as const;

function ctaOf(value: string | null): EditorPlacement["offerCta"] {
  return offerCtas.find((item) => item === value) || "";
}

function toEditorPlacement(row: PlacementRow): EditorPlacement {
  return {
    id: row.id,
    position: row.position,
    side: row.side,
    name: row.name,
    category: row.category,
    destinationUrl: row.destination_url,
    imagePath: row.image_path,
    imageMime: row.image_mime,
    imageWidth: row.image_width,
    imageHeight: row.image_height,
    originalFilename: row.original_filename,
    active: row.active === 1,
    offerExpiresOn: row.offer_expires_on || "",
    offerStartsOn: row.offer_starts_on || "",
    description: row.description || "",
    offerHeadline: row.offer_headline || "",
    offerDetails: row.offer_details || "",
    offerInstructions: row.offer_instructions || "",
    offerCode: row.offer_code || "",
    offerTerms: row.offer_terms || "",
    offerCta: ctaOf(row.offer_cta),
    offerBookingUrl: row.offer_booking_url || "",
    offerRedemption: row.offer_redemption || "",
    exclusiveKind: row.exclusive_kind === "edition" || row.exclusive_kind === "resident" ? row.exclusive_kind : "",
    contactEmail: row.contact_email || "",
    phone: row.phone || "",
    instagram: row.instagram || "",
    facebook: row.facebook || "",
    logoPath: row.logo_path,
    logoMime: row.logo_mime,
    services: row.services || "",
    heroStyle: heroStyleOf(row.hero_style),
    heroImagePath: row.hero_image_path,
    heroImageMime: row.hero_image_mime,
    heroFocalX: clampPercent(row.hero_focal_x),
    heroFocalY: clampPercent(row.hero_focal_y),
    heroOverlay: clampOverlay(row.hero_overlay),
    brandPrimary: row.brand_primary || "",
    brandSecondary: row.brand_secondary || "",
    brandText: row.brand_text || "",
    profilePrimaryCta: profileCtaOf(row.profile_primary_cta),
    profileSecondaryCta: profileCtaOf(row.profile_secondary_cta),
    profilePrimaryLabel: row.profile_primary_label || "",
    profileSecondaryLabel: row.profile_secondary_label || "",
    tagline: row.tagline || "",
    adUnits: row.ad_units === 2 ? 2 : 1,
    dirty: row.dirty === 1,
  };
}

function seedPlaceholders(): {
  name: string;
  category: string;
  line1: string;
  line2: string;
  slug: string;
}[] {
  return [
    { name: "Erin Ridge Dental", category: "Health", line1: "Erin Ridge", line2: "Dental", slug: "erin-ridge-dental" },
    { name: "Oakmont Heating", category: "Home services", line1: "Oakmont", line2: "Heating", slug: "oakmont-heating" },
    { name: "Deer Ridge Market", category: "Grocery", line1: "Deer Ridge", line2: "Market", slug: "deer-ridge-market" },
    { name: "Northstar Plumbing", category: "Home services", line1: "Northstar", line2: "Plumbing", slug: "northstar-plumbing" },
    { name: "Ridge Physio", category: "Health", line1: "Ridge", line2: "Physio", slug: "ridge-physio" },
    { name: "Rivercrest Coffee", category: "Dining", line1: "Rivercrest", line2: "Coffee", slug: "rivercrest-coffee" },
    { name: "Oakmont Auto Care", category: "Automotive", line1: "Oakmont", line2: "Auto Care", slug: "oakmont-auto-care" },
    { name: "Pine and Petal", category: "Retail", line1: "Pine", line2: "and Petal", slug: "pine-and-petal" },
    { name: "Kinlock Pet Care", category: "Pets", line1: "Kinlock", line2: "Pet Care", slug: "kinlock-pet-care" },
    { name: "Meadow Clean Co.", category: "Home services", line1: "Meadow", line2: "Clean Co.", slug: "meadow-clean-co" },
    { name: "Summit Bookkeeping", category: "Professional", line1: "Summit", line2: "Bookkeeping", slug: "summit-bookkeeping" },
    { name: "Oakmont Yoga", category: "Fitness", line1: "Oakmont", line2: "Yoga", slug: "oakmont-yoga" },
  ];
}

function splitBusinessName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return { line1: name.trim() || "Local", line2: "Business" };
  const mid = Math.ceil(parts.length / 2);
  return { line1: parts.slice(0, mid).join(" "), line2: parts.slice(mid).join(" ") };
}

/** Keep seeded placeholder SVGs aligned with the current business name; never leave another brand's art publicly visible. */
async function repairPlaceholderArtwork(db: SqlDatabase) {
  const rows = await db
    .prepare(
      `SELECT id, name, category, position, image_path, original_filename, published_json
       FROM placements
       WHERE original_filename LIKE '%placeholder%'`,
    )
    .all() as Pick<PlacementRow, "id" | "name" | "category" | "position" | "image_path" | "original_filename" | "published_json">[];
  for (const row of rows) {
    if (!row.image_path || !row.image_path.endsWith(".svg")) continue;
    const full = path.join(uploadDir(), row.image_path);
    if (!fs.existsSync(full)) continue;
    const current = fs.readFileSync(full, "utf8");
    if (current.includes(row.name) && !/Erin Ridge Dental/i.test(current)) continue;
    const lines = splitBusinessName(row.name);
    const svg = placeholderSvg({
      name: row.name,
      category: row.category || "Local",
      line1: lines.line1,
      line2: lines.line2,
      index: Math.max(0, (row.position || 1) - 1),
    });
    fs.writeFileSync(full, svg);
    const slug = row.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60);
    const nextName = `${slug || "business"}-placeholder.svg`;
    await db.prepare("UPDATE placements SET original_filename = ?, dirty = 1, updated_at = ? WHERE id = ?").run(nextName, now(), row.id);
    if (row.published_json) {
      try {
        const published = JSON.parse(row.published_json) as Snapshot;
        published.originalFilename = nextName;
        published.name = row.name;
        published.category = row.category;
        await db.prepare("UPDATE placements SET published_json = ? WHERE id = ?").run(JSON.stringify(published), row.id);
      } catch {
        /* keep existing snapshot if unreadable */
      }
    }
  }
}

async function ensureAdmin(db: SqlDatabase) {
  const email = (process.env.ADMIN_EMAIL || "admin@laststopmail.local").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  const existing = await db.prepare("SELECT id, email FROM admins WHERE email = ?").get(email) as { id: string } | undefined;
  const reset = process.env.ADMIN_RESET_PASSWORD === "true";
  const count = await db.prepare("SELECT COUNT(*) AS c FROM admins").get<{ c: number }>();
  if (!existing && (count?.c || 0) > 0) return;
  if (!existing || reset) {
    const chosen = password || `lsm-${crypto.randomUUID().slice(0, 12)}`;
    const passwordHash = hashPassword(chosen);
    if (existing && reset) {
      await db.prepare("UPDATE admins SET password_hash = ? WHERE id = ?").run(passwordHash, existing.id);
    } else if (!existing) {
      await db.prepare("INSERT INTO admins (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)").run(
        crypto.randomUUID(),
        email,
        passwordHash,
        now(),
      );
    }
    if (!process.env.ADMIN_PASSWORD) {
      fs.writeFileSync(path.join(dataDir(), "admin-password.txt"), `Email: ${email}\nPassword: ${chosen}\n`, { mode: 0o600 });
    }
  }
}

async function seedCampaign(db: SqlDatabase) {
  const count = await db.prepare("SELECT COUNT(*) AS c FROM campaigns").get() as { c: number };
  if (count.c > 0) return;
  const stamp = now();
  const campaignId = crypto.randomUUID();
  const meta: Meta = {
    name: "St. Albert — December 2026",
    neighbourhood: defaultEdition.neighbourhood,
    eyebrow: defaultEdition.eyebrow,
    headline: defaultEdition.headline,
    summary: defaultEdition.summary,
    communities: defaultEdition.communities,
    startsOn: "2026-12-01",
    endsOn: "2026-12-31",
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
  const insertPlacement = db.prepare(`
    INSERT INTO placements (
      id, campaign_id, position, side, name, category, destination_url,
      image_path, image_mime, image_width, image_height, original_filename,
      active, offer_expires_on, description, contact_email, phone,
      published_json, dirty, created_at, updated_at
    ) VALUES (
      @id, @campaign_id, @position, @side, @name, @category, @destination_url,
      @image_path, @image_mime, @image_width, @image_height, @original_filename,
      1, NULL, NULL, NULL, NULL,
      @published_json, 0, @created_at, @updated_at
    )
  `);

  const tx = db.transaction(async () => {
    await db.prepare(`
      INSERT INTO campaigns (
        id, slug, name, neighbourhood, eyebrow, headline, summary, communities,
        status, starts_on, ends_on, published_meta, dirty, created_at, updated_at, published_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, 0, ?, ?, ?)
    `).run(
      campaignId,
      "st-albert-december-2026",
      meta.name,
      meta.neighbourhood,
      meta.eyebrow,
      meta.headline,
      meta.summary,
      meta.communities,
      meta.startsOn,
      meta.endsOn,
      JSON.stringify(meta),
      stamp,
      stamp,
      stamp,
    );

    for (const [index, business] of seedPlaceholders().entries()) {
      const id = crypto.randomUUID();
      const filename = `${id}.svg`;
      const svg = placeholderSvg({ ...business, index });
      const { urlOrPath } = await saveUploadBytes(Buffer.from(svg), filename, "image/svg+xml");
      const position = index + 1;
      const row: PlacementRow = {
        id,
        campaign_id: campaignId,
        position,
        side: sideFor(position),
        name: business.name,
        category: business.category,
        destination_url: `https://example.com/${business.slug}`,
        image_path: urlOrPath,
        image_mime: "image/svg+xml",
        image_width: 750,
        image_height: 810,
        original_filename: `${business.slug}-placeholder.svg`,
        active: 1,
        offer_expires_on: null,
        description: null,
        offer_headline: null,
        offer_details: null,
        offer_instructions: null,
        offer_code: null,
        offer_terms: null,
        exclusive_kind: null,
        offer_cta: null,
        offer_booking_url: null,
        offer_redemption: null,
        contact_email: null,
        phone: null,
        logo_path: null,
        logo_mime: null,
        instagram: null,
        facebook: null,
        offer_starts_on: null,
        services: null,
        hero_style: "default",
        hero_image_path: null,
        hero_image_mime: null,
        hero_focal_x: 50,
        hero_focal_y: 50,
        hero_overlay: 0.55,
        brand_primary: null,
        brand_secondary: null,
        brand_text: null,
        profile_primary_cta: null,
        profile_secondary_cta: null,
        profile_primary_label: null,
        profile_secondary_label: null,
        tagline: null,
        ad_units: 1,
        published_json: null,
        dirty: 0,
        created_at: stamp,
        updated_at: stamp,
      };
      await insertPlacement.run({
        ...row,
        published_json: JSON.stringify(snapshot(row)),
      });
    }
  });
  await tx();
}

async function initializeDatabase(db: SqlDatabase) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS campaigns (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      neighbourhood TEXT NOT NULL,
      eyebrow TEXT NOT NULL,
      headline TEXT NOT NULL,
      summary TEXT NOT NULL,
      communities TEXT NOT NULL,
      status TEXT NOT NULL,
      starts_on TEXT,
      ends_on TEXT,
      published_meta TEXT,
      dirty INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      published_at TEXT
    );
    CREATE TABLE IF NOT EXISTS placements (
      id TEXT PRIMARY KEY,
      campaign_id TEXT NOT NULL,
      position INTEGER NOT NULL,
      side TEXT NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      destination_url TEXT NOT NULL,
      image_path TEXT,
      image_mime TEXT,
      image_width INTEGER,
      image_height INTEGER,
      original_filename TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      offer_expires_on TEXT,
      description TEXT,
      contact_email TEXT,
      phone TEXT,
      published_json TEXT,
      dirty INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE (campaign_id, position),
      FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS subscribers (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      neighbourhood TEXT NOT NULL,
      status TEXT NOT NULL,
      consent_text TEXT NOT NULL,
      consent_at TEXT NOT NULL,
      source_path TEXT,
      user_agent TEXT,
      campaign_id TEXT,
      unsubscribe_token TEXT NOT NULL UNIQUE,
      unsubscribed_at TEXT,
      webhook_status TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS inquiries (
      id TEXT PRIMARY KEY,
      business_name TEXT NOT NULL,
      contact_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      industry TEXT NOT NULL,
      neighbourhood TEXT NOT NULL,
      message TEXT,
      campaign_id TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      campaign_id TEXT,
      placement_id TEXT,
      visitor_key TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_events_type_campaign ON events(type, campaign_id);
    CREATE INDEX IF NOT EXISTS idx_events_placement ON events(type, placement_id);
    CREATE INDEX IF NOT EXISTS idx_placements_campaign ON placements(campaign_id);
  `);
  if (!process.env.VERCEL || process.env.ALLOW_DB_SEED === "1") {
    await ensureAdmin(db);
    await seedCampaign(db);
  }
  await migrate(db);
}

export async function getDb() {
  const db = getSqlDatabase();
  globalDb.lsmDbInit ||= initializeDatabase(db).catch((error) => {
    globalDb.lsmDbInit = undefined;
    logCaughtError("db-init", error);
    throw error;
  });
  await globalDb.lsmDbInit;
  return db;
}

async function addColumn(db: SqlDatabase, table: string, column: string, definition: string) {
  const columns = await db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  if (!columns.some((item) => item.name === column)) {
    await db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

async function seedCommunities(db: SqlDatabase) {
  const count = await db.prepare("SELECT COUNT(*) AS c FROM communities").get() as { c: number };
  if (count.c > 0) return;
  const stamp = now();
  const rows = [
    ["st-albert", "St. Albert", "St. Albert", "Deer Ridge, Erin Ridge, Oakmont, Woodlands", 0],
    ["edmonton", "Edmonton", "Edmonton", "West Edmonton, Rosenthal, Secord, Webber Greens, Potter Greens, Glastonbury, Edgemont, The Grange, The Hamptons", 1],
    ["west-edmonton", "West Edmonton", "Edmonton", "Rosenthal, Secord, Webber Greens, Potter Greens, Glastonbury, The Grange, The Hamptons, Edgemont", 2],
    ["calgary", "Calgary", "Calgary", "", 3],
  ] as const;
  const insert = db.prepare(`
    INSERT INTO communities (id, slug, name, city, summary, neighbourhoods, active, sort_order, created_at, updated_at)
    VALUES (?, ?, ?, ?, '', ?, 1, ?, ?, ?)
  `);
  for (const [slug, name, city, neighbourhoods, sort] of rows) {
    await insert.run(crypto.randomUUID(), slug, name, city, neighbourhoods, sort, stamp, stamp);
  }
}

async function migrate(db: SqlDatabase) {
  await addColumn(db, "events", "visitor_key", "TEXT");
  await addColumn(db, "events", "variant", "TEXT");
  await addColumn(db, "events", "source", "TEXT");
  await addColumn(db, "placements", "offer_headline", "TEXT");
  await addColumn(db, "placements", "offer_code", "TEXT");
  await addColumn(db, "placements", "offer_terms", "TEXT");
  await addColumn(db, "placements", "exclusive_kind", "TEXT");
  await addColumn(db, "campaigns", "headline_b", "TEXT");
  await addColumn(db, "campaigns", "cover_path", "TEXT");
  await addColumn(db, "campaigns", "cover_mime", "TEXT");
  await addColumn(db, "campaigns", "cover_width", "INTEGER");
  await addColumn(db, "campaigns", "cover_height", "INTEGER");
  await addColumn(db, "subscribers", "interests", "TEXT");
  await addColumn(db, "inquiries", "source_path", "TEXT");
  await addColumn(db, "inquiries", "notify_status", "TEXT");
  await addColumn(db, "inquiries", "service", "TEXT");
  await addColumn(db, "inquiries", "city", "TEXT");
  await addColumn(db, "inquiries", "quantity", "TEXT");
  await addColumn(db, "inquiries", "details", "TEXT");
  await addColumn(db, "events", "label", "TEXT");
  await addColumn(db, "events", "community", "TEXT");
  await addColumn(db, "campaigns", "city", "TEXT");
  await addColumn(db, "campaigns", "distribution_qty", "TEXT");
  await addColumn(db, "campaigns", "industries", "TEXT");
  await addColumn(db, "campaigns", "show_upcoming", "INTEGER NOT NULL DEFAULT 0");
  await addColumn(db, "campaigns", "participation_fee", "TEXT");
  await addColumn(db, "placements", "offer_starts_on", "TEXT");
  await addColumn(db, "placements", "logo_path", "TEXT");
  await addColumn(db, "placements", "logo_mime", "TEXT");
  await addColumn(db, "placements", "instagram", "TEXT");
  await addColumn(db, "placements", "facebook", "TEXT");
  await addColumn(db, "placements", "offer_details", "TEXT");
  await addColumn(db, "placements", "offer_instructions", "TEXT");
  await addColumn(db, "placements", "offer_cta", "TEXT");
  await addColumn(db, "placements", "offer_booking_url", "TEXT");
  await addColumn(db, "placements", "offer_redemption", "TEXT");
  await addColumn(db, "campaigns", "front_art_path", "TEXT");
  await addColumn(db, "campaigns", "front_art_mime", "TEXT");
  await addColumn(db, "campaigns", "front_art_width", "INTEGER");
  await addColumn(db, "campaigns", "front_art_height", "INTEGER");
  await addColumn(db, "campaigns", "back_art_path", "TEXT");
  await addColumn(db, "campaigns", "back_art_mime", "TEXT");
  await addColumn(db, "campaigns", "back_art_width", "INTEGER");
  await addColumn(db, "campaigns", "back_art_height", "INTEGER");
  await addColumn(db, "campaigns", "hotspots_json", "TEXT");
  await addColumn(db, "placements", "services", "TEXT");
  await addColumn(db, "placements", "hero_style", "TEXT");
  await addColumn(db, "placements", "hero_image_path", "TEXT");
  await addColumn(db, "placements", "hero_image_mime", "TEXT");
  await addColumn(db, "placements", "hero_focal_x", "REAL");
  await addColumn(db, "placements", "hero_focal_y", "REAL");
  await addColumn(db, "placements", "hero_overlay", "REAL");
  await addColumn(db, "placements", "brand_primary", "TEXT");
  await addColumn(db, "placements", "brand_secondary", "TEXT");
  await addColumn(db, "placements", "brand_text", "TEXT");
  await addColumn(db, "placements", "profile_primary_cta", "TEXT");
  await addColumn(db, "placements", "profile_secondary_cta", "TEXT");
  await addColumn(db, "placements", "profile_primary_label", "TEXT");
  await addColumn(db, "placements", "profile_secondary_label", "TEXT");
  await addColumn(db, "placements", "tagline", "TEXT");
  await addColumn(db, "placements", "ad_units", "INTEGER NOT NULL DEFAULT 1");
  await repairPlaceholderArtwork(db);
  await db.exec(`
    CREATE TABLE IF NOT EXISTS communities (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      city TEXT NOT NULL,
      summary TEXT NOT NULL DEFAULT '',
      neighbourhoods TEXT NOT NULL DEFAULT '',
      active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
  if (!process.env.VERCEL || process.env.ALLOW_DB_SEED === "1") {
    await seedCommunities(db);
  }
  await ensureRotationTable(db);
  const neighbourhoodUpdates = [
    ["st-albert", "Deer Ridge, Erin Ridge, Oakmont, Woodlands"],
    ["west-edmonton", "Rosenthal, Secord, Webber Greens, Potter Greens, Glastonbury, The Grange, The Hamptons, Edgemont"],
    ["edmonton", "West Edmonton, Rosenthal, Secord, Webber Greens, Potter Greens, Glastonbury, Edgemont, The Grange, The Hamptons"],
    ["calgary", "Upper Mount Royal, Elbow Park, Britannia"],
  ] as const;
  const neighbourhoodStmt = db.prepare("UPDATE communities SET neighbourhoods = ?, updated_at = ? WHERE slug = ?");
  for (const [slug, neighbourhoods] of neighbourhoodUpdates) {
    await neighbourhoodStmt.run(neighbourhoods, now(), slug);
  }
  await db.exec("CREATE INDEX IF NOT EXISTS idx_events_visitor ON events(type, campaign_id, visitor_key)");
  const oldHeadline = "Your Neighbourhood. Your Local Offers.";
  const nextHeadline = "Your Neighbourhood Has Something Special for You.";
  const oldSummary = "Discover local businesses, explore neighbourhood offers, and connect with services right in your community.";
  const rows = await db.prepare("SELECT id, neighbourhood, headline, summary, published_meta FROM campaigns").all() as {
    id: string;
    neighbourhood: string;
    headline: string;
    summary: string;
    published_meta: string | null;
  }[];
  const update = db.prepare("UPDATE campaigns SET headline = ?, summary = ?, published_meta = ? WHERE id = ?");
  for (const row of rows) {
    const nextSummary = `Explore special offers and local businesses featured in your ${row.neighbourhood || "community"} edition.`;
    let headline = row.headline;
    let summary = row.summary;
    let meta = row.published_meta;
    let changed = false;
    if (headline === oldHeadline) {
      headline = nextHeadline;
      changed = true;
    }
    if (summary === oldSummary) {
      summary = nextSummary;
      changed = true;
    }
    if (meta) {
      try {
        const parsed = JSON.parse(meta) as Meta;
        if (parsed.headline === oldHeadline) {
          parsed.headline = nextHeadline;
          changed = true;
        }
        if (parsed.summary === oldSummary) {
          parsed.summary = nextSummary;
          changed = true;
        }
        if (changed) meta = JSON.stringify(parsed);
      } catch {
        meta = row.published_meta;
      }
    }
    if (changed) await update.run(headline, summary, meta, row.id);
  }
  // Safe draft upserts for public upcoming opportunity cards (does not alter published editions).
  await ensureUpcomingOpportunityCampaigns(db);
  if (!process.env.VERCEL || process.env.ALLOW_DB_SEED === "1") {
    await ensureCalgaryEdition01(db);
  }
}

const CALGARY_EDITION_SLUG = "calgary-edition-01";
const CALGARY_PROJECT_CONTENT_ID = "calgary-edition-01-portfolio";

const EDMONTON_UPCOMING_SLUG = "edmonton-spring-2027";

/** Keep upcoming opportunity cards editable via admin; never mutates published editions. */
async function ensureUpcomingOpportunityCampaigns(db: SqlDatabase) {
  const stamp = now();
  const calgary = await db.prepare("SELECT id, status FROM campaigns WHERE slug = ?").get(CALGARY_EDITION_SLUG) as
    | { id: string; status: string }
    | undefined;
  if (calgary?.status === "draft") {
    // Only fill blanks / strip edition numbers — admin edits stick after that.
    await db.prepare(`
      UPDATE campaigns SET
        name = CASE WHEN name LIKE '%Edition%' OR TRIM(name) = '' THEN 'Calgary' ELSE name END,
        neighbourhood = COALESCE(NULLIF(TRIM(neighbourhood), ''), 'Calgary'),
        city = COALESCE(NULLIF(TRIM(city), ''), 'Calgary'),
        communities = COALESCE(NULLIF(TRIM(communities), ''), 'Upper Mount Royal, Elbow Park & Britannia'),
        distribution_qty = COALESCE(NULLIF(TRIM(distribution_qty), ''), '5,000 homes'),
        industries = COALESCE(NULLIF(TRIM(industries), ''), 'Accepting Businesses'),
        starts_on = COALESCE(starts_on, '2027-02-01'),
        ends_on = COALESCE(ends_on, '2027-03-31'),
        show_upcoming = 1,
        updated_at = ?
      WHERE slug = ? AND status = 'draft'
    `).run(stamp, CALGARY_EDITION_SLUG);
  }

  const edmonton = await db.prepare("SELECT id, status FROM campaigns WHERE slug = ?").get(EDMONTON_UPCOMING_SLUG) as
    | { id: string; status: string }
    | undefined;
  if (!edmonton) {
    await db.prepare(`
      INSERT INTO campaigns (
        id, slug, name, neighbourhood, eyebrow, headline, summary, communities,
        status, starts_on, ends_on, city, distribution_qty, industries, show_upcoming,
        published_meta, dirty, created_at, updated_at, published_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?, NULL, ?, 1, NULL, 1, ?, ?, NULL)
    `).run(
      crypto.randomUUID(),
      EDMONTON_UPCOMING_SLUG,
      "Edmonton",
      "Edmonton",
      "THE EDMONTON NEIGHBOURHOOD EDITION",
      "Your Neighbourhood Has Something Special for You.",
      "An upcoming Local Business Awareness Project for Edmonton neighbourhoods.",
      "To be announced",
      "2027-02-01",
      "2027-03-31",
      "Edmonton",
      "Accepting Businesses",
      stamp,
      stamp,
    );
  } else if (edmonton.status === "draft") {
    await db.prepare(`
      UPDATE campaigns SET
        name = CASE WHEN name LIKE '%Edition%' OR TRIM(name) = '' THEN 'Edmonton' ELSE name END,
        neighbourhood = COALESCE(NULLIF(TRIM(neighbourhood), ''), 'Edmonton'),
        city = COALESCE(NULLIF(TRIM(city), ''), 'Edmonton'),
        communities = COALESCE(NULLIF(TRIM(communities), ''), 'To be announced'),
        industries = COALESCE(NULLIF(TRIM(industries), ''), 'Accepting Businesses'),
        starts_on = COALESCE(starts_on, '2027-02-01'),
        ends_on = COALESCE(ends_on, '2027-03-31'),
        show_upcoming = 1,
        updated_at = ?
      WHERE slug = ? AND status = 'draft'
    `).run(stamp, EDMONTON_UPCOMING_SLUG);
  }
}

async function ensureCalgaryEdition01(db: SqlDatabase) {
  const stamp = now();
  const name = "Calgary";
  const neighbourhood = "Calgary";
  const city = "Calgary";
  const communities = "Upper Mount Royal, Elbow Park & Britannia";
  const summary =
    "We're bringing local businesses and homeowners together across Upper Mount Royal, Elbow Park and Britannia. This project is currently in development.";
  const eyebrow = "THE CALGARY NEIGHBOURHOOD EDITION";
  const headline = "Your Neighbourhood Has Something Special for You.";
  const distributionQty = "5,000 homes";

  const existing = await db.prepare("SELECT id FROM campaigns WHERE slug = ?").get(CALGARY_EDITION_SLUG) as { id: string } | undefined;
  let campaignId = existing?.id;
  if (!campaignId) {
    campaignId = crypto.randomUUID();
    await db.prepare(`
      INSERT INTO campaigns (
        id, slug, name, neighbourhood, eyebrow, headline, summary, communities,
        status, starts_on, ends_on, city, distribution_qty, industries, show_upcoming,
        published_meta, dirty, created_at, updated_at, published_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?, ?, ?, 1, NULL, 1, ?, ?, NULL)
    `).run(
      campaignId,
      CALGARY_EDITION_SLUG,
      name,
      neighbourhood,
      eyebrow,
      headline,
      summary,
      communities,
      "2027-02-01",
      "2027-03-31",
      city,
      distributionQty,
      "Accepting Businesses",
      stamp,
      stamp,
    );
  } else {
    await db.prepare(`
      UPDATE campaigns SET
        name = ?, neighbourhood = ?, eyebrow = ?, headline = ?, summary = ?, communities = ?,
        city = ?, distribution_qty = ?, show_upcoming = 1, updated_at = ?
      WHERE slug = ? AND status = 'draft'
    `).run(name, neighbourhood, eyebrow, headline, summary, communities, city, distributionQty, stamp, CALGARY_EDITION_SLUG);
  }

  await db.exec(`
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

  const meta = JSON.stringify({
    community: `Calgary · ${communities}`,
    date: "Spring 2027",
    quantity: distributionQty,
    businesses: "",
    deliveryMethod: "",
    campaignStatus: "In Development",
    quantityKind: "planned",
    editionSlug: CALGARY_EDITION_SLUG,
    campaignId,
  });

  const content = await db.prepare("SELECT id FROM content_items WHERE id = ?").get(CALGARY_PROJECT_CONTENT_ID) as
    | { id: string }
    | undefined;
  if (!content) {
    await db.prepare(`
      INSERT INTO content_items
        (id, kind, title, subtitle, body, meta, image_path, image_mime, published, sort_order, created_at, updated_at)
      VALUES (?, 'project', ?, ?, ?, ?, NULL, NULL, 1, 0, ?, ?)
    `).run(CALGARY_PROJECT_CONTENT_ID, name, communities, summary, meta, stamp, stamp);
  } else {
    await db.prepare(`
      UPDATE content_items
      SET title = ?, subtitle = ?, body = ?, meta = ?, published = 1, sort_order = 0, updated_at = ?
      WHERE id = ?
    `).run(name, communities, summary, meta, stamp, CALGARY_PROJECT_CONTENT_ID);
  }
}

export async function getAdminByEmail(email: string) {
  return await (await getDb())
    .prepare("SELECT id, email, password_hash FROM admins WHERE email = ?")
    .get(email.trim().toLowerCase()) as { id: string; email: string; password_hash: string } | undefined;
}

export async function updateAdminPassword(email: string, passwordHash: string) {
  await (await getDb()).prepare("UPDATE admins SET password_hash = ? WHERE email = ?").run(passwordHash, email.trim().toLowerCase());
}

async function campaignById(id: string) {
  return await (await getDb()).prepare("SELECT * FROM campaigns WHERE id = ?").get(id) as CampaignRow | undefined;
}

async function campaignBySlug(slug: string) {
  return await (await getDb()).prepare("SELECT * FROM campaigns WHERE slug = ?").get(slug) as CampaignRow | undefined;
}

async function placementsFor(campaignId: string) {
  return await (await getDb())
    .prepare("SELECT * FROM placements WHERE campaign_id = ? ORDER BY position ASC")
    .all(campaignId) as PlacementRow[];
}

async function uniqueSlug(base: string, exceptId?: string) {
  const db = (await getDb());
  let slug = slugify(base);
  let n = 2;
  while (true) {
    const row = await db.prepare("SELECT id FROM campaigns WHERE slug = ?").get(slug) as { id: string } | undefined;
    if (!row || row.id === exceptId) return slug;
    slug = `${slugify(base).slice(0, 70)}-${n}`;
    n += 1;
  }
}

export async function listCampaignSummaries(): Promise<CampaignSummary[]> {
  const db = (await getDb());
  const campaigns = await db.prepare("SELECT * FROM campaigns ORDER BY created_at DESC").all() as CampaignRow[];
  const counts = await db.prepare("SELECT campaign_id, COUNT(*) AS c FROM placements GROUP BY campaign_id").all() as {
    campaign_id: string;
    c: number;
  }[];
  const dirtyPlacements = await db
    .prepare("SELECT DISTINCT campaign_id FROM placements WHERE dirty = 1")
    .all() as { campaign_id: string }[];
  const countMap = new Map(counts.map((row) => [row.campaign_id, row.c]));
  const dirtySet = new Set(dirtyPlacements.map((row) => row.campaign_id));
  return campaigns.map((row) => ({
    ...toEditorCampaign(row),
    filled: countMap.get(row.id) || 0,
    unpublished: row.dirty === 1 || dirtySet.has(row.id) || row.status === "draft",
  }));
}

export async function getEditor(id: string) {
  const campaign = await campaignById(id);
  if (!campaign) return null;
  return {
    campaign: toEditorCampaign(campaign),
    placements: (await placementsFor(id)).map(toEditorPlacement),
  };
}

export async function createCampaign(input: {
  name: string;
  neighbourhood: string;
  startsOn: string;
  endsOn: string;
}) {
  const db = (await getDb());
  const id = crypto.randomUUID();
  const stamp = now();
  const slug = await uniqueSlug(input.name);
  await db.prepare(`
    INSERT INTO campaigns (
      id, slug, name, neighbourhood, eyebrow, headline, summary, communities,
      status, starts_on, ends_on, published_meta, dirty, created_at, updated_at, published_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, NULL, 1, ?, ?, NULL)
  `).run(
    id,
    slug,
    input.name.trim(),
    input.neighbourhood.trim(),
    defaultEdition.eyebrow,
    defaultEdition.headline,
    defaultEdition.summary,
    defaultEdition.communities,
    input.startsOn || null,
    input.endsOn || null,
    stamp,
    stamp,
  );
  return id;
}

export async function updateCampaign(
  id: string,
  input: {
    name: string;
    slug: string;
    neighbourhood: string;
    eyebrow: string;
    headline: string;
    summary: string;
    communities: string;
    startsOn: string;
    endsOn: string;
    headlineB: string;
    city: string;
    distributionQty: string;
    industries: string;
    participationFee: string;
    showUpcoming: boolean;
  },
) {
  const current = await campaignById(id);
  if (!current) throw new AppError("Campaign not found.", 404);
  const slug = current.status === "draft" ? await uniqueSlug(input.slug, id) : current.slug;
  await (await getDb())
    .prepare(`
      UPDATE campaigns SET
        name = ?, slug = ?, neighbourhood = ?, eyebrow = ?, headline = ?, headline_b = ?, summary = ?,
        communities = ?, starts_on = ?, ends_on = ?, city = ?, distribution_qty = ?, industries = ?,
        participation_fee = ?, show_upcoming = ?, dirty = 1, updated_at = ?
      WHERE id = ?
    `)
    .run(
      input.name,
      slug,
      input.neighbourhood,
      input.eyebrow,
      input.headline,
      input.headlineB.trim() || null,
      input.summary,
      input.communities,
      input.startsOn || null,
      input.endsOn || null,
      input.city.trim() || null,
      input.distributionQty.trim() || null,
      input.industries.trim() || null,
      input.participationFee.trim() || null,
      input.showUpcoming ? 1 : 0,
      now(),
      id,
    );
  return await getEditor(id);
}

export async function archiveCampaign(id: string) {
  const current = await campaignById(id);
  if (!current) throw new AppError("Campaign not found.", 404);
  if (!current.published_meta) throw new AppError("Publish the campaign before archiving it.");
  await (await getDb()).prepare("UPDATE campaigns SET status = 'archived', updated_at = ? WHERE id = ?").run(now(), id);
  return await getEditor(id);
}

export async function deleteCampaign(id: string) {
  const current = await campaignById(id);
  if (!current) throw new AppError("Campaign not found.", 404);
  if (current.status !== "draft") {
    throw new AppError("Published and archived editions stay available so old postcard links keep working.");
  }
  const files = (await placementsFor(id)).map((row) => row.image_path);
  await (await getDb()).prepare("DELETE FROM campaigns WHERE id = ?").run(id);
  for (const file of files) await releaseFile(file, null);
}

async function releaseFile(filename: string | null, keepIfUsedBy?: string | null) {
  if (!filename) return;
  const rows = await (await getDb()).prepare("SELECT id, image_path, published_json FROM placements").all() as {
    id: string;
    image_path: string | null;
    published_json: string | null;
  }[];
  const usedByPlacement = rows.some((row) => {
    if (keepIfUsedBy && row.id === keepIfUsedBy && row.image_path === filename) return false;
    if (row.image_path === filename) return true;
    return Boolean(row.published_json && row.published_json.includes(`"${filename}"`));
  });
  const covers = await (await getDb()).prepare("SELECT cover_path, published_meta FROM campaigns").all() as {
    cover_path: string | null;
    published_meta: string | null;
  }[];
  const usedByCover = covers.some(
    (row) => row.cover_path === filename || Boolean(row.published_meta && row.published_meta.includes(`"${filename}"`)),
  );
  const used = usedByPlacement || usedByCover;
  if (used) return;
  const full = resolveMediaPath(filename);
  if (full && fs.existsSync(full)) fs.rmSync(full);
}

export async function publishCampaign(id: string) {
  const current = await campaignById(id);
  if (!current) throw new AppError("Campaign not found.", 404);
  const placements = await placementsFor(id);
  const ready = placements.filter(
    (row) =>
      row.active === 1 &&
      Boolean(row.name?.trim()) &&
      (!row.destination_url || isSafeHttpUrl(row.destination_url)),
  );
  if (ready.length === 0) {
    throw new AppError("Add at least one active business with a name before publishing.");
  }
  const stamp = now();
  const db = (await getDb());
  const tx = db.transaction(async () => {
    const update = db.prepare("UPDATE placements SET published_json = ?, dirty = 0, updated_at = ? WHERE id = ?");
    for (const row of placements) await update.run(JSON.stringify(snapshot(row)), stamp, row.id);
    await db.prepare(`
      UPDATE campaigns
      SET status = 'published', published_meta = ?, dirty = 0, published_at = ?, updated_at = ?
      WHERE id = ?
    `).run(JSON.stringify(metaOf({ ...current, updated_at: stamp })), stamp, stamp, id);
  });
  await tx();
  return await getEditor(id);
}

function copyUpload(filename: string | null) {
  if (!filename) return null;
  if (/^https?:\/\//i.test(filename)) return filename;
  const source = resolveMediaPath(filename);
  if (!source) return null;
  if (!fs.existsSync(source)) return null;
  const next = `${crypto.randomUUID()}${path.extname(filename).toLowerCase()}`;
  fs.copyFileSync(source, path.join(uploadDir(), next));
  return next;
}

export async function duplicateCampaign(id: string) {
  const current = await campaignById(id);
  if (!current) throw new AppError("Campaign not found.", 404);
  const stamp = now();
  const nextId = crypto.randomUUID();
  const db = (await getDb());
  const placements = await placementsFor(id);
  const tx = db.transaction(async () => {
    await db.prepare(`
      INSERT INTO campaigns (
        id, slug, name, neighbourhood, eyebrow, headline, headline_b, summary, communities,
        cover_path, cover_mime, cover_width, cover_height,
        status, starts_on, ends_on, published_meta, dirty, created_at, updated_at, published_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, NULL, 1, ?, ?, NULL)
    `).run(
      nextId,
      await uniqueSlug(`${current.slug}-copy`),
      `${current.name} copy`,
      current.neighbourhood,
      current.eyebrow,
      current.headline,
      current.headline_b,
      current.summary,
      current.communities,
      copyUpload(current.cover_path),
      current.cover_mime,
      current.cover_width,
      current.cover_height,
      current.starts_on,
      current.ends_on,
      stamp,
      stamp,
    );
    const insert = db.prepare(`
      INSERT INTO placements (
        id, campaign_id, position, side, name, category, destination_url,
        image_path, image_mime, image_width, image_height, original_filename,
        active, offer_expires_on, description, offer_headline, offer_details, offer_instructions, offer_code, offer_terms, exclusive_kind,
        offer_cta, offer_booking_url, offer_redemption,
        contact_email, phone,
        published_json, dirty, created_at, updated_at
      ) VALUES (
        @id, @campaign_id, @position, @side, @name, @category, @destination_url,
        @image_path, @image_mime, @image_width, @image_height, @original_filename,
        @active, @offer_expires_on, @description, @offer_headline, @offer_details, @offer_instructions, @offer_code, @offer_terms, @exclusive_kind,
        @offer_cta, @offer_booking_url, @offer_redemption,
        @contact_email, @phone,
        NULL, 1, @created_at, @updated_at
      )
    `);
    for (const row of placements) {
      await insert.run({
        ...row,
        id: crypto.randomUUID(),
        campaign_id: nextId,
        image_path: copyUpload(row.image_path),
        created_at: stamp,
        updated_at: stamp,
      });
    }
  });
  await tx();
  return nextId;
}

export type PlacementInput = {
  campaignId: string;
  id?: string;
  position: number;
  name: string;
  category: string;
  destinationUrl: string;
  active: boolean;
  offerExpiresOn: string;
  description: string;
  offerHeadline: string;
  offerDetails: string;
  offerInstructions: string;
  offerCode: string;
  offerTerms: string;
  offerCta: EditorPlacement["offerCta"];
  offerBookingUrl: string;
  offerRedemption: string;
  exclusiveKind: "" | "edition" | "resident";
  contactEmail: string;
  phone: string;
  offerStartsOn: string;
  instagram: string;
  facebook: string;
  services?: string;
  heroStyle?: EditorPlacement["heroStyle"];
  heroFocalX?: number;
  heroFocalY?: number;
  heroOverlay?: number;
  brandPrimary?: string;
  brandSecondary?: string;
  brandText?: string;
  profilePrimaryCta?: EditorPlacement["profilePrimaryCta"];
  profileSecondaryCta?: EditorPlacement["profileSecondaryCta"];
  profilePrimaryLabel?: string;
  profileSecondaryLabel?: string;
  tagline?: string;
  adUnits?: 1 | 2;
  clearHeroImage?: boolean;
};

export async function savePlacement(input: PlacementInput) {
  const campaign = await campaignById(input.campaignId);
  if (!campaign) throw new AppError("Campaign not found.", 404);
  if (input.position < 1 || input.position > POSITIONS) throw new AppError(`Choose a position from 1 to ${POSITIONS}.`);
  const db = (await getDb());
  const stamp = now();
  const side = sideFor(input.position);
  const tx = db.transaction(async () => {
    if (input.id) {
      const current = await db.prepare("SELECT * FROM placements WHERE id = ? AND campaign_id = ?").get(input.id, input.campaignId) as
        | PlacementRow
        | undefined;
      if (!current) throw new AppError("Advertisement not found.", 404);
      const occupant = await db
        .prepare("SELECT id, position FROM placements WHERE campaign_id = ? AND position = ? AND id != ?")
        .get(input.campaignId, input.position, input.id) as { id: string; position: number } | undefined;
      if (occupant) {
        await db.prepare("UPDATE placements SET position = -1 WHERE id = ?").run(occupant.id);
        await db.prepare("UPDATE placements SET position = ?, side = ?, dirty = 1, updated_at = ? WHERE id = ?").run(
          current.position,
          sideFor(current.position),
          stamp,
          occupant.id,
        );
      }
      const previousHero = current.hero_image_path;
      await db.prepare(`
        UPDATE placements SET
          position = ?, side = ?, name = ?, category = ?, destination_url = ?, active = ?,
          offer_expires_on = ?, offer_starts_on = ?, description = ?, offer_headline = ?, offer_details = ?, offer_instructions = ?, offer_code = ?, offer_terms = ?, exclusive_kind = ?,
          offer_cta = ?, offer_booking_url = ?, offer_redemption = ?,
          contact_email = ?, phone = ?, instagram = ?, facebook = ?,
          services = ?, hero_style = ?, hero_focal_x = ?, hero_focal_y = ?, hero_overlay = ?,
          brand_primary = ?, brand_secondary = ?, brand_text = ?,
          profile_primary_cta = ?, profile_secondary_cta = ?,
          profile_primary_label = ?, profile_secondary_label = ?,
          tagline = ?, ad_units = ?,
          hero_image_path = CASE WHEN ? = 1 THEN NULL ELSE hero_image_path END,
          hero_image_mime = CASE WHEN ? = 1 THEN NULL ELSE hero_image_mime END,
          dirty = 1, updated_at = ?
        WHERE id = ?
      `).run(
        input.position,
        side,
        input.name,
        input.category,
        input.destinationUrl,
        input.active ? 1 : 0,
        input.offerExpiresOn || null,
        input.offerStartsOn || null,
        input.description || null,
        input.offerHeadline || null,
        input.offerDetails || null,
        input.offerInstructions || null,
        input.offerCode || null,
        input.offerTerms || null,
        input.exclusiveKind || null,
        input.offerCta || null,
        input.offerBookingUrl || null,
        input.offerRedemption || null,
        input.contactEmail || null,
        input.phone || null,
        input.instagram || null,
        input.facebook || null,
        input.services?.trim() || null,
        heroStyleOf(input.heroStyle),
        clampPercent(input.heroFocalX),
        clampPercent(input.heroFocalY),
        clampOverlay(input.heroOverlay),
        sanitizeHexColor(input.brandPrimary || "", "") || null,
        sanitizeHexColor(input.brandSecondary || "", "") || null,
        sanitizeHexColor(input.brandText || "", "") || null,
        profileCtaOf(input.profilePrimaryCta) || null,
        profileCtaOf(input.profileSecondaryCta) || null,
        input.profilePrimaryLabel?.trim() || null,
        input.profileSecondaryLabel?.trim() || null,
        input.tagline?.trim() || null,
        input.adUnits === 2 ? 2 : 1,
        input.clearHeroImage ? 1 : 0,
        input.clearHeroImage ? 1 : 0,
        stamp,
        input.id,
      );
      if (input.clearHeroImage && previousHero) await releaseFile(previousHero, input.id);
      return input.id;
    }
    const occupant = await db
      .prepare("SELECT id FROM placements WHERE campaign_id = ? AND position = ?")
      .get(input.campaignId, input.position) as { id: string } | undefined;
    if (occupant) throw new AppError("That position already has an advertisement. Edit it, or choose an empty position.");
    const filled = await db.prepare("SELECT COUNT(*) AS c FROM placements WHERE campaign_id = ?").get(input.campaignId) as { c: number };
    if (filled.c >= POSITIONS) throw new AppError(`This campaign already has ${POSITIONS} advertisements.`);
    const id = crypto.randomUUID();
    await db.prepare(`
      INSERT INTO placements (
        id, campaign_id, position, side, name, category, destination_url,
        image_path, image_mime, image_width, image_height, original_filename,
        active, offer_expires_on, offer_starts_on, description, offer_headline, offer_details, offer_instructions, offer_code, offer_terms, exclusive_kind,
        offer_cta, offer_booking_url, offer_redemption, contact_email, phone, instagram, facebook,
        services, hero_style, hero_focal_x, hero_focal_y, hero_overlay,
        brand_primary, brand_secondary, brand_text, profile_primary_cta, profile_secondary_cta,
        profile_primary_label, profile_secondary_label, tagline, ad_units,
        published_json, dirty, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL, NULL, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 1, ?, ?)
    `).run(
      id,
      input.campaignId,
      input.position,
      side,
      input.name,
      input.category,
      input.destinationUrl,
      input.active ? 1 : 0,
      input.offerExpiresOn || null,
      input.offerStartsOn || null,
      input.description || null,
      input.offerHeadline || null,
      input.offerDetails || null,
      input.offerInstructions || null,
      input.offerCode || null,
      input.offerTerms || null,
      input.exclusiveKind || null,
      input.offerCta || null,
      input.offerBookingUrl || null,
      input.offerRedemption || null,
      input.contactEmail || null,
      input.phone || null,
      input.instagram || null,
      input.facebook || null,
      input.services?.trim() || null,
      heroStyleOf(input.heroStyle),
      clampPercent(input.heroFocalX),
      clampPercent(input.heroFocalY),
      clampOverlay(input.heroOverlay),
      sanitizeHexColor(input.brandPrimary || "", "") || null,
      sanitizeHexColor(input.brandSecondary || "", "") || null,
      sanitizeHexColor(input.brandText || "", "") || null,
      profileCtaOf(input.profilePrimaryCta) || null,
      profileCtaOf(input.profileSecondaryCta) || null,
      input.profilePrimaryLabel?.trim() || null,
      input.profileSecondaryLabel?.trim() || null,
      input.tagline?.trim() || null,
      input.adUnits === 2 ? 2 : 1,
      stamp,
      stamp,
    );
    await db.prepare("UPDATE campaigns SET dirty = 1, updated_at = ? WHERE id = ?").run(stamp, input.campaignId);
    return id;
  });
  await tx();
  return await getEditor(input.campaignId);
}

export async function attachImage(
  input: {
    campaignId: string;
    position: number;
    placementId?: string;
    filename: string;
    mime: string;
    width: number | null;
    height: number | null;
    originalFilename: string;
  },
) {
  const campaign = await campaignById(input.campaignId);
  if (!campaign) throw new AppError("Campaign not found.", 404);
  const db = (await getDb());
  const stamp = now();
  let placementId = input.placementId;
  const tx = db.transaction(async () => {
    if (!placementId) {
      const occupant = await db
        .prepare("SELECT id FROM placements WHERE campaign_id = ? AND position = ?")
        .get(input.campaignId, input.position) as { id: string } | undefined;
      if (occupant) placementId = occupant.id;
    }
    if (!placementId) {
      placementId = crypto.randomUUID();
      await db.prepare(`
        INSERT INTO placements (
          id, campaign_id, position, side, name, category, destination_url,
          image_path, image_mime, image_width, image_height, original_filename,
          active, published_json, dirty, created_at, updated_at
        ) VALUES (?, ?, ?, ?, 'Untitled business', 'Other', '', ?, ?, ?, ?, ?, 1, NULL, 1, ?, ?)
      `).run(
        placementId,
        input.campaignId,
        input.position,
        sideFor(input.position),
        input.filename,
        input.mime,
        input.width,
        input.height,
        input.originalFilename,
        stamp,
        stamp,
      );
      return;
    }
    const current = await db.prepare("SELECT * FROM placements WHERE id = ? AND campaign_id = ?").get(placementId, input.campaignId) as
      | PlacementRow
      | undefined;
    if (!current) throw new AppError("Advertisement not found.", 404);
    const previous = current.image_path;
    await db.prepare(`
      UPDATE placements
      SET image_path = ?, image_mime = ?, image_width = ?, image_height = ?, original_filename = ?, dirty = 1, updated_at = ?
      WHERE id = ?
    `).run(input.filename, input.mime, input.width, input.height, input.originalFilename, stamp, placementId);
    if (previous && previous !== input.filename) {
      const publishedStillUses = current.published_json?.includes(`"${previous}"`);
      if (!publishedStillUses) await releaseFile(previous, placementId);
      clearVariantsFor(previous);
    }
  });
  await tx();
  clearVariantsFor(input.filename);
  await db.prepare("UPDATE campaigns SET dirty = 1, updated_at = ? WHERE id = ?").run(stamp, input.campaignId);
  return await getEditor(input.campaignId);
}

export async function deletePlacement(id: string) {
  const row = await (await getDb()).prepare("SELECT * FROM placements WHERE id = ?").get(id) as PlacementRow | undefined;
  if (!row) throw new AppError("Advertisement not found.", 404);
  await (await getDb()).prepare("DELETE FROM placements WHERE id = ?").run(id);
  await (await getDb()).prepare("UPDATE campaigns SET dirty = 1, updated_at = ? WHERE id = ?").run(now(), row.campaign_id);
  await releaseFile(row.image_path, null);
  if (row.published_json) {
    try {
      const published = JSON.parse(row.published_json) as Snapshot;
      if (published.imagePath && published.imagePath !== row.image_path) await releaseFile(published.imagePath, null);
    } catch {
      /* ignore malformed snapshots */
    }
  }
  return await getEditor(row.campaign_id);
}

export async function reorderPlacements(campaignId: string, slots: (string | null)[]) {
  if (!await campaignById(campaignId)) throw new AppError("Campaign not found.", 404);
  if (slots.length !== POSITIONS) throw new AppError(`Reorder all ${POSITIONS} positions together.`);
  const ids = slots.filter((id): id is string => Boolean(id));
  if (new Set(ids).size !== ids.length) throw new AppError("Each advertisement can only occupy one position.");
  const db = (await getDb());
  const existing = await placementsFor(campaignId);
  const known = new Set(existing.map((row) => row.id));
  if (ids.length !== existing.length || ids.some((id) => !known.has(id))) {
    throw new AppError("The order did not match this campaign.");
  }
  const stamp = now();
  const tx = db.transaction(async () => {
    for (const [index, row] of existing.entries()) {
      await db.prepare("UPDATE placements SET position = ? WHERE id = ?").run(-(index + 1), row.id);
    }
    for (const [index, id] of slots.entries()) {
      if (!id) continue;
      const position = index + 1;
      await db.prepare("UPDATE placements SET position = ?, side = ?, dirty = 1, updated_at = ? WHERE id = ?").run(
        position,
        sideFor(position),
        stamp,
        id,
      );
    }
    await db.prepare("UPDATE campaigns SET dirty = 1, updated_at = ? WHERE id = ?").run(stamp, campaignId);
  });
  await tx();
  return await getEditor(campaignId);
}

export async function disableExpired(campaignId: string) {
  if (!await campaignById(campaignId)) throw new AppError("Campaign not found.", 404);
  const today = todayInEdmonton();
  const db = (await getDb());
  const rows = (await placementsFor(campaignId)).filter((row) => row.offer_expires_on && row.offer_expires_on < today);
  const stamp = now();
  const tx = db.transaction(async () => {
    for (const row of rows) {
      let published = row.published_json;
      if (published) {
        const snap = JSON.parse(published) as Snapshot;
        snap.active = false;
        published = JSON.stringify(snap);
      }
      await db.prepare("UPDATE placements SET active = 0, published_json = ?, dirty = 0, updated_at = ? WHERE id = ?").run(
        published,
        stamp,
        row.id,
      );
    }
  });
  await tx();
  return { editor: await getEditor(campaignId), disabled: rows.length };
}

const profileKeys = [
  "phone",
  "contactEmail",
  "description",
  "offerStartsOn",
  "logoPath",
  "logoMime",
  "instagram",
  "facebook",
  "offerDetails",
  "offerInstructions",
  "offerCta",
  "offerBookingUrl",
  "offerRedemption",
  "services",
  "heroStyle",
  "heroImagePath",
  "heroImageMime",
  "heroFocalX",
  "heroFocalY",
  "heroOverlay",
  "brandPrimary",
  "brandSecondary",
  "brandText",
  "profilePrimaryCta",
  "profileSecondaryCta",
  "profilePrimaryLabel",
  "profileSecondaryLabel",
  "tagline",
  "adUnits",
] as const;

function publishedSnapshot(row: PlacementRow): Snapshot | null {
  if (!row.published_json) return null;
  try {
    const parsed = JSON.parse(row.published_json) as Partial<Snapshot>;
    const live = snapshot(row);
    const merged = { ...live, ...parsed };
    if (row.dirty === 1) {
      for (const key of profileKeys) {
        if (!Object.prototype.hasOwnProperty.call(parsed, key)) merged[key] = null;
      }
    }
    return merged;
  } catch {
    return null;
  }
}

async function publicFrom(row: CampaignRow, preview: boolean) {
  const meta = !preview && row.published_meta ? (JSON.parse(row.published_meta) as Meta) : null;
  const campaign: PublicCampaign = {
    id: row.id,
    slug: row.slug,
    status: row.status,
    name: meta?.name || row.name,
    neighbourhood: meta?.neighbourhood || row.neighbourhood,
    city: row.city || "",
    eyebrow: meta?.eyebrow || row.eyebrow,
    headline: meta?.headline || row.headline,
    summary: meta?.summary || row.summary,
    communities: meta?.communities || row.communities,
    startsOn: meta?.startsOn ?? row.starts_on,
    endsOn: meta?.endsOn ?? row.ends_on,
    headlineB: meta ? meta.headlineB || null : row.headline_b,
    coverPath: meta ? meta.coverPath || null : row.cover_path,
    coverMime: meta ? meta.coverMime || null : row.cover_mime,
    coverWidth: meta ? meta.coverWidth || null : row.cover_width,
    coverHeight: meta ? meta.coverHeight || null : row.cover_height,
    frontArtPath: meta ? meta.frontArtPath || null : row.front_art_path,
    frontArtMime: meta ? meta.frontArtMime || null : row.front_art_mime,
    frontArtWidth: meta ? meta.frontArtWidth || null : row.front_art_width,
    frontArtHeight: meta ? meta.frontArtHeight || null : row.front_art_height,
    backArtPath: meta ? meta.backArtPath || null : row.back_art_path,
    backArtMime: meta ? meta.backArtMime || null : row.back_art_mime,
    backArtWidth: meta ? meta.backArtWidth || null : row.back_art_width,
    backArtHeight: meta ? meta.backArtHeight || null : row.back_art_height,
    hotspotsJson: meta ? meta.hotspotsJson || null : row.hotspots_json,
    distributionQty: row.distribution_qty || "",
    industries: row.industries || "",
  };
  if (!preview && row.status === "draft") return { unavailable: true as const, campaign, ads: [] as PublicAd[] };
  const today = todayInEdmonton();
  const ads: PublicAd[] = [];
  for (const placement of await placementsFor(row.id)) {
    const source = preview ? snapshot(placement) : publishedSnapshot(placement);
    if (!source) continue;
    if (!source.active || !source.name) continue;
    // Leave publisher records intact while temporarily hiding withdrawn advertisers.
    if (!preview && isTemporarilyHiddenAdvertiser(source.name)) continue;
    // Optional website: empty is fine; non-empty must be safe http(s).
    if (source.destinationUrl && !isSafeHttpUrl(source.destinationUrl)) continue;
    const offerExpired = Boolean(source.offerExpiresOn && source.offerExpiresOn < today);
    const offerNotStarted = Boolean(source.offerStartsOn && source.offerStartsOn > today);
    const placeholderArt = isPlaceholderArtwork(source.originalFilename);
    ads.push({
      id: placement.id,
      name: source.name,
      // Never expose seeded placeholder artwork on public surfaces.
      imagePath: placeholderArt ? "" : source.imagePath || "",
      imageMime: placeholderArt ? "" : source.imageMime || "application/octet-stream",
      imageWidth: placeholderArt ? null : source.imageWidth,
      imageHeight: placeholderArt ? null : source.imageHeight,
      position: source.position,
      category: source.category || "",
      offerHeadline: !offerNotStarted ? source.offerHeadline || null : null,
      offerDetails: !offerNotStarted ? source.offerDetails || null : null,
      offerInstructions: !offerNotStarted ? source.offerInstructions || null : null,
      offerCode: !offerNotStarted ? source.offerCode || null : null,
      offerTerms: !offerNotStarted ? source.offerTerms || null : null,
      offerCta: !offerNotStarted ? ctaOf(source.offerCta) : "",
      offerBookingUrl: !offerNotStarted ? source.offerBookingUrl || null : null,
      offerRedemption: !offerNotStarted ? source.offerRedemption || "" : "",
      exclusiveKind:
        !offerNotStarted && (source.exclusiveKind === "edition" || source.exclusiveKind === "resident") ? source.exclusiveKind : null,
      offerExpiresOn: source.offerExpiresOn,
      offerStartsOn: source.offerStartsOn,
      offerExpired,
      description: source.description,
      phone: source.phone,
      contactEmail: source.contactEmail || null,
      destinationUrl: source.destinationUrl || "",
      logoPath: source.logoPath,
      logoMime: source.logoMime,
      instagram: source.instagram,
      facebook: source.facebook,
      placeholder: isExampleDestination(source.destinationUrl),
      placeholderArt,
      services: source.services || "",
      heroStyle: heroStyleOf(source.heroStyle),
      heroImagePath: source.heroImagePath,
      heroImageMime: source.heroImageMime,
      heroFocalX: clampPercent(source.heroFocalX),
      heroFocalY: clampPercent(source.heroFocalY),
      heroOverlay: clampOverlay(source.heroOverlay),
      brandPrimary: source.brandPrimary || "",
      brandSecondary: source.brandSecondary || "",
      brandText: source.brandText || "",
      profilePrimaryCta: profileCtaOf(source.profilePrimaryCta),
      profileSecondaryCta: profileCtaOf(source.profileSecondaryCta),
      profilePrimaryLabel: source.profilePrimaryLabel || "",
      profileSecondaryLabel: source.profileSecondaryLabel || "",
      tagline: source.tagline || "",
      adUnits: source.adUnits === 2 ? 2 : 1,
    });
  }
  ads.sort((a, b) => a.position - b.position);
  return { unavailable: false as const, campaign, ads };
}

export async function getPublicBySlug(slug: string, preview: boolean) {
  const row = await campaignBySlug(slug);
  if (!row) return null;
  return await publicFrom(row, preview);
}

export async function getFeaturedPublic() {
  const row = await (await getDb())
    .prepare(`
      SELECT * FROM campaigns
      WHERE status IN ('published', 'archived') AND published_meta IS NOT NULL
      ORDER BY CASE status WHEN 'published' THEN 0 ELSE 1 END, COALESCE(published_at, updated_at) DESC
      LIMIT 1
    `)
    .get() as CampaignRow | undefined;
  if (!row) return null;
  const result = await publicFrom(row, false);
  if (result.unavailable) return null;
  return result;
}

export async function listPublicCampaigns() {
  const rows = await (await getDb())
    .prepare(`
      SELECT * FROM campaigns
      WHERE status IN ('published', 'archived') AND published_meta IS NOT NULL
      ORDER BY COALESCE(starts_on, published_at) DESC
    `)
    .all() as CampaignRow[];
  return (await Promise.all(rows.map((row) => publicFrom(row, false)))).filter((row) => !row.unavailable);
}

export async function destinationFor(placementId: string, preview: boolean) {
  const row = await (await getDb()).prepare("SELECT * FROM placements WHERE id = ?").get(placementId) as PlacementRow | undefined;
  if (!row) return null;
  const campaign = await campaignById(row.campaign_id);
  if (!campaign) return null;
  const source = preview ? snapshot(row) : row.published_json ? (JSON.parse(row.published_json) as Snapshot) : null;
  if (!source || !preview && campaign.status === "draft") return null;
  if (!source.active || !isSafeHttpUrl(source.destinationUrl)) return null;
  if (!preview && isTemporarilyHiddenAdvertiser(source.name || "")) return null;
  return {
    url: source.destinationUrl,
    campaignId: campaign.id,
    placementId: row.id,
    community: communitySlugFor(campaign.slug, campaign.neighbourhood),
  };
}

export type TrackEvent =
  | "page_view"
  | "ad_click"
  | "code_copy"
  | "quote_click"
  | "inquiry_submit"
  | "service_view"
  | "contact_click"
  | "profile_view"
  | "offer_view"
  | "outbound_click"
  | "newsletter_signup"
  | "form_start"
  | "offer_save"
  | "offer_share"
  | "postcard_flip"
  | "ad_impression";

export async function recordEvent(
  type: TrackEvent,
  campaignId: string | null,
  placementId: string | null,
  visitorKey: string | null,
  variant: string | null = null,
  source: string | null = null,
  label: string | null = null,
  community: string | null = null,
) {
  await (await getDb())
    .prepare(
      "INSERT INTO events (type, campaign_id, placement_id, visitor_key, variant, source, label, community, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .run(type, campaignId, placementId, visitorKey, variant, source, label, community, now());
}

export async function campaignExists(id: string) {
  return Boolean(await campaignById(id));
}

export async function canTrack(id: string) {
  const row = await campaignById(id);
  return Boolean(row && row.status !== "draft");
}

export async function saveSubscriber(input: {
  email: string;
  neighbourhood: string;
  consentText: string;
  sourcePath: string;
  userAgent: string;
  campaignId: string | null;
  interests: string;
}) {
  const db = (await getDb());
  const email = input.email.trim().toLowerCase();
  const stamp = now();
  const existing = await db.prepare("SELECT id, status, unsubscribe_token FROM subscribers WHERE email = ?").get(email) as
    | { id: string; status: string; unsubscribe_token: string }
    | undefined;
  if (existing) {
    await db.prepare(`
      UPDATE subscribers
      SET neighbourhood = ?, status = 'subscribed', consent_text = ?, consent_at = ?, source_path = ?,
          user_agent = ?, campaign_id = ?, interests = ?, unsubscribed_at = NULL
      WHERE id = ?
    `).run(
      input.neighbourhood,
      input.consentText,
      stamp,
      input.sourcePath || null,
      input.userAgent.slice(0, 180) || null,
      input.campaignId,
      input.interests || null,
      existing.id,
    );
    return { id: existing.id, token: existing.unsubscribe_token, created: false, consentAt: stamp };
  }
  const id = crypto.randomUUID();
  const token = crypto.randomUUID();
  await db.prepare(`
    INSERT INTO subscribers (
      id, email, neighbourhood, status, consent_text, consent_at, source_path, user_agent,
      campaign_id, interests, unsubscribe_token, unsubscribed_at, webhook_status, created_at
    ) VALUES (?, ?, ?, 'subscribed', ?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?)
  `).run(
    id,
    email,
    input.neighbourhood,
    input.consentText,
    stamp,
    input.sourcePath || null,
    input.userAgent.slice(0, 180) || null,
    input.campaignId,
    input.interests || null,
    token,
    stamp,
  );
  return { id, token, created: true, consentAt: stamp };
}

export async function markWebhook(id: string, status: string) {
  await (await getDb()).prepare("UPDATE subscribers SET webhook_status = ? WHERE id = ?").run(status, id);
}

export async function listSubscribers(filter: { neighbourhood?: string; status?: string }) {
  const clauses: string[] = [];
  const args: string[] = [];
  if (filter.neighbourhood) {
    clauses.push("neighbourhood = ?");
    args.push(filter.neighbourhood);
  }
  if (filter.status === "subscribed" || filter.status === "unsubscribed") {
    clauses.push("status = ?");
    args.push(filter.status);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = await (await getDb())
    .prepare(`SELECT * FROM subscribers ${where} ORDER BY consent_at DESC`)
    .all(...args) as {
    id: string;
    email: string;
    neighbourhood: string;
    status: "subscribed" | "unsubscribed";
    consent_text: string;
    consent_at: string;
    source_path: string | null;
    interests: string | null;
    created_at: string;
  }[];
  return rows.map(
    (row): SubscriberRow => ({
      id: row.id,
      email: row.email,
      neighbourhood: row.neighbourhood,
      status: row.status,
      consentText: row.consent_text,
      consentAt: row.consent_at,
      sourcePath: row.source_path,
      interests: row.interests || "",
      createdAt: row.created_at,
    }),
  );
}

export async function subscriberByToken(token: string) {
  return await (await getDb()).prepare("SELECT email, status FROM subscribers WHERE unsubscribe_token = ?").get(token) as
    | { email: string; status: string }
    | undefined;
}

export async function unsubscribe(token: string) {
  const row = await subscriberByToken(token);
  if (!row) return false;
  await (await getDb())
    .prepare("UPDATE subscribers SET status = 'unsubscribed', unsubscribed_at = ? WHERE unsubscribe_token = ?")
    .run(now(), token);
  return true;
}

export async function saveInquiry(input: {
  businessName: string;
  contactName: string;
  email: string;
  phone: string;
  industry: string;
  neighbourhood: string;
  message: string;
  campaignId: string | null;
  sourcePath: string;
  service: string;
  city: string;
  quantity: string;
  details: string;
}) {
  const id = crypto.randomUUID();
  await (await getDb())
    .prepare(`
      INSERT INTO inquiries (
        id, business_name, contact_name, email, phone, industry, neighbourhood, message,
        campaign_id, source_path, notify_status, service, city, quantity, details, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?)
    `)
    .run(
      id,
      input.businessName,
      input.contactName,
      input.email,
      input.phone,
      input.industry || "",
      input.neighbourhood || "",
      input.message,
      input.campaignId,
      input.sourcePath || null,
      input.service || "",
      input.city || "",
      input.quantity || "",
      input.details || "",
      now(),
    );
  return id;
}

export async function setInquiryNotice(id: string, status: "pending" | "sent" | "failed") {
  await (await getDb()).prepare("UPDATE inquiries SET notify_status = ? WHERE id = ?").run(status, id);
}

export async function inquiryById(id: string) {
  return (await listInquiries()).find((row) => row.id === id) || null;
}

export async function listInquiries() {
  const rows = await (await getDb()).prepare("SELECT * FROM inquiries ORDER BY created_at DESC").all() as {
    id: string;
    business_name: string;
    contact_name: string;
    email: string;
    phone: string;
    industry: string;
    neighbourhood: string;
    message: string | null;
    source_path: string | null;
    notify_status: string | null;
    service: string | null;
    city: string | null;
    quantity: string | null;
    details: string | null;
    created_at: string;
  }[];
  return rows.map(
    (row): InquiryRow => ({
      id: row.id,
      businessName: row.business_name,
      contactName: row.contact_name,
      email: row.email,
      phone: row.phone,
      industry: row.industry,
      neighbourhood: row.neighbourhood,
      message: row.message || "",
      sourcePath: row.source_path || "",
      notifyStatus: row.notify_status === "sent" || row.notify_status === "failed" ? row.notify_status : "pending",
      service: row.service || "",
      city: row.city || "",
      quantity: row.quantity || "",
      details: row.details || "",
      createdAt: row.created_at,
    }),
  );
}

export type AnalyticsQuery = {
  campaignId?: string;
  neighbourhood?: string;
  placementId?: string;
  from?: string;
  to?: string;
};

export async function listPlacementOptions() {
  return await (await getDb())
    .prepare(
      `SELECT placements.id AS id, placements.name AS name, campaigns.name AS campaign
       FROM placements JOIN campaigns ON campaigns.id = placements.campaign_id
       ORDER BY campaigns.name, placements.position`,
    )
    .all() as { id: string; name: string; campaign: string }[];
}

export async function getAnalytics(query: AnalyticsQuery = {}): Promise<Analytics> {
  const db = (await getDb());
  const count = async (sql: string, args: unknown[] = []) => (await db.prepare(sql).get(...args) as { c: number }).c;
  const campaignRows = await db.prepare("SELECT id, name, neighbourhood, slug FROM campaigns ORDER BY created_at DESC").all() as {
    id: string;
    name: string;
    neighbourhood: string;
    slug: string;
  }[];
  const communitySlug = (query.neighbourhood || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const scopedIds =
    query.campaignId || query.neighbourhood
      ? campaignRows
          .filter((row) => {
            if (query.campaignId && row.id !== query.campaignId) return false;
            if (!query.neighbourhood) return true;
            const name = query.neighbourhood.trim().toLowerCase();
            return row.neighbourhood.trim().toLowerCase() === name || (communitySlug && row.slug.startsWith(`${communitySlug}-`));
          })
          .map((row) => row.id)
      : undefined;
  const start = query.from ? edmontonInstant(query.from, false) : null;
  const end = query.to ? edmontonInstant(query.to, true) : null;

  function scope(options: { ids?: string[]; placement?: boolean; column: string }) {
    const parts: string[] = [];
    const args: unknown[] = [];
    const ids = options.ids ?? scopedIds;
    if (ids) {
      if (ids.length === 0) parts.push("1 = 0");
      else {
        parts.push(`campaign_id IN (${ids.map(() => "?").join(",")})`);
        args.push(...ids);
      }
    }
    if (options.placement && query.placementId) {
      parts.push("placement_id = ?");
      args.push(query.placementId);
    }
    if (start) {
      parts.push(`${options.column} >= ?`);
      args.push(start);
    }
    if (end) {
      parts.push(`${options.column} <= ?`);
      args.push(end);
    }
    return { sql: parts.length ? `AND ${parts.join(" AND ")}` : "", args };
  }

  async function traffic(ids?: string[]) {
    const view = scope({ ids, column: "created_at" });
    const click = scope({ ids, placement: true, column: "created_at" });
    return {
      visits: await count(`SELECT COUNT(*) AS c FROM events WHERE type = 'page_view' ${view.sql}`, view.args),
      uniqueVisitors: await count(
        `SELECT COUNT(DISTINCT visitor_key) AS c FROM events WHERE type = 'page_view' AND visitor_key IS NOT NULL ${view.sql}`,
        view.args,
      ),
      qrVisits: await count(
        `SELECT COUNT(*) AS c FROM events WHERE type = 'page_view' AND source = 'qr' ${view.sql}`,
        view.args,
      ),
      clicks: await count(`SELECT COUNT(*) AS c FROM events WHERE type = 'ad_click' ${click.sql}`, click.args),
      uniqueClicks: await count(
        `SELECT COUNT(*) AS c FROM (
           SELECT placement_id, visitor_key FROM events
           WHERE type = 'ad_click' AND visitor_key IS NOT NULL ${click.sql}
           GROUP BY placement_id, visitor_key
         )`,
        click.args,
      ),
      engagedVisitors: await count(
        `SELECT COUNT(DISTINCT visitor_key) AS c FROM events WHERE type = 'ad_click' AND visitor_key IS NOT NULL ${click.sql}`,
        click.args,
      ),
      codeCopies: await count(`SELECT COUNT(*) AS c FROM events WHERE type = 'code_copy' ${click.sql}`, click.args),
      impressions: await count(`SELECT COUNT(*) AS c FROM events WHERE type = 'ad_impression' ${click.sql}`, click.args),
      uniqueImpressions: await count(
        `SELECT COUNT(*) AS c FROM (
           SELECT placement_id, visitor_key FROM events
           WHERE type = 'ad_impression' AND visitor_key IS NOT NULL ${click.sql}
           GROUP BY placement_id, visitor_key
         )`,
        click.args,
      ),
      firstPostcardImpressions: await count(
        `SELECT COUNT(*) AS c FROM events WHERE type = 'ad_impression' AND label LIKE 'first-postcard-%' ${click.sql}`,
        click.args,
      ),
    };
  }

  const totals = await traffic();
  const people = scope({ column: "consent_at" });
  const asks = scope({ column: "created_at" });
  const signups = await count(`SELECT COUNT(*) AS c FROM subscribers WHERE status = 'subscribed' ${people.sql}`, people.args);
  const inquiries = await count(`SELECT COUNT(*) AS c FROM inquiries WHERE 1 = 1 ${asks.sql}`, asks.args);
  const viewScope = scope({ column: "created_at" });
  const clickScope = scope({ placement: true, column: "created_at" });

  const visitorRows = await db
    .prepare(
      `SELECT campaign_id AS id, COUNT(DISTINCT visitor_key) AS c
       FROM events
       WHERE type = 'page_view' AND visitor_key IS NOT NULL AND campaign_id IS NOT NULL ${viewScope.sql}
       GROUP BY campaign_id`,
    )
    .all(...viewScope.args) as { id: string; c: number }[];
  const visitorsByCampaign = new Map(visitorRows.map((row) => [row.id, row.c]));

  const clickRows = await db
    .prepare(
      `SELECT placement_id,
              COUNT(*) AS clicks,
              COUNT(DISTINCT visitor_key) AS unique_clicks
       FROM events
       WHERE type = 'ad_click' AND placement_id IS NOT NULL ${clickScope.sql}
       GROUP BY placement_id
       ORDER BY unique_clicks DESC, clicks DESC`,
    )
    .all(...clickScope.args) as { placement_id: string; clicks: number; unique_clicks: number }[];

  const businesses = await Promise.all(clickRows.map(async (row) => {
    const placement = await db.prepare("SELECT name, campaign_id, published_json FROM placements WHERE id = ?").get(row.placement_id) as
      | { name: string; campaign_id: string; published_json: string | null }
      | undefined;
    const campaign = placement
      ? (await db.prepare("SELECT name FROM campaigns WHERE id = ?").get(placement.campaign_id) as { name: string } | undefined)
      : undefined;
    let name = placement?.name || "Removed advertisement";
    if (placement?.published_json) {
      try {
        name = (JSON.parse(placement.published_json) as Snapshot).name || name;
      } catch {
        /* keep current name */
      }
    }
    return {
      id: row.placement_id,
      name,
      campaign: campaign?.name || "—",
      clicks: row.clicks,
      uniqueClicks: row.unique_clicks,
      visitors: placement ? visitorsByCampaign.get(placement.campaign_id) || 0 : 0,
      profileViews: 0,
      offerViews: 0,
      impressions: 0,
      uniqueImpressions: 0,
      firstPostcard: 0,
    };
  }));

  const profileScope = scope({ placement: true, column: "created_at" });
  const profileRows = await db
    .prepare(
      `SELECT placement_id, type, COUNT(*) AS c
       FROM events
       WHERE type IN ('profile_view', 'offer_view') AND placement_id IS NOT NULL ${profileScope.sql}
       GROUP BY placement_id, type`,
    )
    .all(...profileScope.args) as { placement_id: string; type: string; c: number }[];
  const byPlacement = new Map(businesses.map((business) => [business.id, business]));

  async function ensureBusiness(placementId: string) {
    const existing = byPlacement.get(placementId);
    if (existing) return existing;
    const placement = await db.prepare("SELECT name, campaign_id, published_json FROM placements WHERE id = ?").get(placementId) as
      | { name: string; campaign_id: string; published_json: string | null }
      | undefined;
    if (!placement) return null;
    const campaign = await db.prepare("SELECT name FROM campaigns WHERE id = ?").get(placement.campaign_id) as { name: string } | undefined;
    let name = placement.name;
    if (placement.published_json) {
      try {
        name = (JSON.parse(placement.published_json) as Snapshot).name || name;
      } catch {
        /* keep current name */
      }
    }
    const created = {
      id: placementId,
      name,
      campaign: campaign?.name || "—",
      clicks: 0,
      uniqueClicks: 0,
      visitors: visitorsByCampaign.get(placement.campaign_id) || 0,
      profileViews: 0,
      offerViews: 0,
      impressions: 0,
      uniqueImpressions: 0,
      firstPostcard: 0,
    };
    businesses.push(created);
    byPlacement.set(placementId, created);
    return created;
  }

  for (const row of profileRows) {
    const current = await ensureBusiness(row.placement_id);
    if (!current) continue;
    if (row.type === "profile_view") current.profileViews = row.c;
    if (row.type === "offer_view") current.offerViews = row.c;
  }

  const impressionRows = await db
    .prepare(
      `SELECT placement_id,
              COUNT(*) AS impressions,
              COUNT(DISTINCT visitor_key) AS unique_impressions,
              SUM(CASE WHEN label LIKE 'first-postcard-%' THEN 1 ELSE 0 END) AS first_postcard
       FROM events
       WHERE type = 'ad_impression' AND placement_id IS NOT NULL ${profileScope.sql}
       GROUP BY placement_id`,
    )
    .all(...profileScope.args) as {
    placement_id: string;
    impressions: number;
    unique_impressions: number;
    first_postcard: number;
  }[];
  for (const row of impressionRows) {
    const current = await ensureBusiness(row.placement_id);
    if (!current) continue;
    current.impressions = row.impressions;
    current.uniqueImpressions = row.unique_impressions;
    current.firstPostcard = row.first_postcard;
  }

  const campaigns = await Promise.all(campaignRows
    .filter((row) => !scopedIds || scopedIds.includes(row.id))
    .map(async (row) => {
      const rowTraffic = await traffic([row.id]);
      const rowPeople = scope({ ids: [row.id], column: "consent_at" });
      const rowAsks = scope({ ids: [row.id], column: "created_at" });
      return {
        id: row.id,
        name: row.name,
        ...rowTraffic,
        signups: await count(
          `SELECT COUNT(*) AS c FROM subscribers WHERE status = 'subscribed' ${rowPeople.sql}`,
          rowPeople.args,
        ),
        inquiries: await count(`SELECT COUNT(*) AS c FROM inquiries WHERE 1 = 1 ${rowAsks.sql}`, rowAsks.args),
      };
    }));

  const tests = await db.prepare("SELECT id, name, headline, headline_b, published_meta FROM campaigns").all() as {
    id: string;
    name: string;
    headline: string;
    headline_b: string | null;
    published_meta: string | null;
  }[];
  const headlineGroups = await Promise.all(tests.map(async (row) => {
    if (scopedIds && !scopedIds.includes(row.id)) return [];
    let aLabel = row.headline;
    let bLabel = row.headline_b || "";
    if (row.published_meta) {
      try {
        const meta = JSON.parse(row.published_meta) as Meta;
        aLabel = meta.headline || aLabel;
        bLabel = meta.headlineB || "";
      } catch {
        bLabel = row.headline_b || "";
      }
    }
    if (!bLabel.trim()) return [];
    const variantScope = scope({ ids: [row.id], column: "created_at" });
    const counts = await db
      .prepare(
        `SELECT variant, COUNT(*) AS c FROM events
         WHERE type = 'page_view' AND variant IN ('a', 'b') ${variantScope.sql}
         GROUP BY variant`,
      )
      .all(...variantScope.args) as { variant: string; c: number }[];
    return [
      {
        id: row.id,
        name: row.name,
        aLabel,
        bLabel,
        aVisits: counts.find((item) => item.variant === "a")?.c || 0,
        bVisits: counts.find((item) => item.variant === "b")?.c || 0,
      },
    ];
  }));
  const headlines = headlineGroups.flat();

  const dateParts: string[] = [];
  const dateArgs: unknown[] = [];
  if (start) {
    dateParts.push("created_at >= ?");
    dateArgs.push(start);
  }
  if (end) {
    dateParts.push("created_at <= ?");
    dateArgs.push(end);
  }
  const dated = { sql: dateParts.length ? `AND ${dateParts.join(" AND ")}` : "", args: dateArgs };
  const website = {
    quoteClicks: await count(`SELECT COUNT(*) AS c FROM events WHERE type = 'quote_click' ${dated.sql}`, dated.args),
    formStarts: await count(`SELECT COUNT(*) AS c FROM events WHERE type = 'form_start' ${dated.sql}`, dated.args),
    residentVisits: await count(`SELECT COUNT(*) AS c FROM events WHERE type = 'page_view' AND source = 'resident' ${dated.sql}`, dated.args),
    serviceViews: await count(`SELECT COUNT(*) AS c FROM events WHERE type = 'service_view' ${dated.sql}`, dated.args),
    contactClicks: await count(`SELECT COUNT(*) AS c FROM events WHERE type = 'contact_click' ${dated.sql}`, dated.args),
    inquirySubmissions: await count(`SELECT COUNT(*) AS c FROM events WHERE type = 'inquiry_submit' ${dated.sql}`, dated.args),
    newsletterSignups: await count(`SELECT COUNT(*) AS c FROM events WHERE type = 'newsletter_signup' ${dated.sql}`, dated.args),
    profileViews: await count(`SELECT COUNT(*) AS c FROM events WHERE type = 'profile_view' ${dated.sql}`, dated.args),
    offerViews: await count(`SELECT COUNT(*) AS c FROM events WHERE type = 'offer_view' ${dated.sql}`, dated.args),
    outboundClicks: await count(`SELECT COUNT(*) AS c FROM events WHERE type = 'outbound_click' ${dated.sql}`, dated.args),
    savedOffers: await count(`SELECT COUNT(*) AS c FROM events WHERE type = 'offer_save' ${dated.sql}`, dated.args),
    offerShares: await count(`SELECT COUNT(*) AS c FROM events WHERE type = 'offer_share' ${dated.sql}`, dated.args),
    returningVisitors: await count(
      `SELECT COUNT(*) AS c FROM (
         SELECT visitor_key FROM events
         WHERE visitor_key IS NOT NULL ${dated.sql}
         GROUP BY visitor_key
         HAVING COUNT(DISTINCT substr(created_at, 1, 10)) > 1
       )`,
      dated.args,
    ),
  };

  businesses.sort(
    (a, b) =>
      b.impressions - a.impressions ||
      b.uniqueImpressions - a.uniqueImpressions ||
      b.uniqueClicks - a.uniqueClicks ||
      a.name.localeCompare(b.name),
  );

  return { ...totals, signups, inquiries, businesses, campaigns, headlines, website };
}

export async function attachCover(input: {
  campaignId: string;
  filename: string;
  mime: string;
  width: number | null;
  height: number | null;
}) {
  const current = await campaignById(input.campaignId);
  if (!current) throw new AppError("Campaign not found.", 404);
  const previous = current.cover_path;
  await (await getDb())
    .prepare(
      `UPDATE campaigns
       SET cover_path = ?, cover_mime = ?, cover_width = ?, cover_height = ?, dirty = 1, updated_at = ?
       WHERE id = ?`,
    )
    .run(input.filename, input.mime, input.width, input.height, now(), input.campaignId);
  if (previous && previous !== input.filename && !current.published_meta?.includes(`"${previous}"`)) {
    await releaseFile(previous, null);
  }
  return await getEditor(input.campaignId);
}

export async function attachPostcardArt(input: {
  campaignId: string;
  side: "front" | "back";
  filename: string;
  mime: string;
  width: number | null;
  height: number | null;
}) {
  const current = await campaignById(input.campaignId);
  if (!current) throw new AppError("Campaign not found.", 404);
  const previous = input.side === "front" ? current.front_art_path : current.back_art_path;
  if (input.side === "front") {
    await (await getDb())
      .prepare(
        `UPDATE campaigns
         SET front_art_path = ?, front_art_mime = ?, front_art_width = ?, front_art_height = ?, dirty = 1, updated_at = ?
         WHERE id = ?`,
      )
      .run(input.filename, input.mime, input.width, input.height, now(), input.campaignId);
  } else {
    await (await getDb())
      .prepare(
        `UPDATE campaigns
         SET back_art_path = ?, back_art_mime = ?, back_art_width = ?, back_art_height = ?, dirty = 1, updated_at = ?
         WHERE id = ?`,
      )
      .run(input.filename, input.mime, input.width, input.height, now(), input.campaignId);
  }
  if (previous && previous !== input.filename && !current.published_meta?.includes(`"${previous}"`)) {
    await releaseFile(previous, null);
  }
  return await getEditor(input.campaignId);
}

export async function saveHotspots(campaignId: string, hotspotsJson: string) {
  const current = await campaignById(campaignId);
  if (!current) throw new AppError("Campaign not found.", 404);
  await (await getDb())
    .prepare("UPDATE campaigns SET hotspots_json = ?, dirty = 1, updated_at = ? WHERE id = ?")
    .run(hotspotsJson, now(), campaignId);
  return await getEditor(campaignId);
}

export async function attachLogo(placementId: string, filename: string, mime: string) {
  const row = await (await getDb()).prepare("SELECT * FROM placements WHERE id = ?").get(placementId) as PlacementRow | undefined;
  if (!row) throw new AppError("Advertisement not found.", 404);
  const previous = row.logo_path;
  await (await getDb())
    .prepare("UPDATE placements SET logo_path = ?, logo_mime = ?, dirty = 1, updated_at = ? WHERE id = ?")
    .run(filename, mime, now(), placementId);
  await (await getDb()).prepare("UPDATE campaigns SET dirty = 1, updated_at = ? WHERE id = ?").run(now(), row.campaign_id);
  if (previous && previous !== filename && !row.published_json?.includes(`"${previous}"`)) await releaseFile(previous, placementId);
  return await getEditor(row.campaign_id);
}

export async function attachHeroImage(placementId: string, filename: string, mime: string) {
  const row = await (await getDb()).prepare("SELECT * FROM placements WHERE id = ?").get(placementId) as PlacementRow | undefined;
  if (!row) throw new AppError("Advertisement not found.", 404);
  const previous = row.hero_image_path;
  await (await getDb())
    .prepare(
      `UPDATE placements
       SET hero_image_path = ?, hero_image_mime = ?, hero_style = 'photo', dirty = 1, updated_at = ?
       WHERE id = ?`,
    )
    .run(filename, mime, now(), placementId);
  await (await getDb()).prepare("UPDATE campaigns SET dirty = 1, updated_at = ? WHERE id = ?").run(now(), row.campaign_id);
  if (previous && previous !== filename && !row.published_json?.includes(`"${previous}"`)) await releaseFile(previous, placementId);
  return await getEditor(row.campaign_id);
}

type CommunityRow = {
  id: string;
  slug: string;
  name: string;
  city: string;
  summary: string;
  neighbourhoods: string;
  active: number;
  sort_order: number;
};

function toCommunity(row: CommunityRow): CommunityRecord {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    city: row.city,
    summary: row.summary,
    neighbourhoods: row.neighbourhoods,
    active: row.active === 1,
    sortOrder: row.sort_order,
  };
}

export async function listCommunities(activeOnly = false): Promise<CommunityRecord[]> {
  const sql = activeOnly
    ? "SELECT * FROM communities WHERE active = 1 ORDER BY sort_order, name"
    : "SELECT * FROM communities ORDER BY sort_order, name";
  return (await (await getDb()).prepare(sql).all() as CommunityRow[]).map(toCommunity);
}

export async function getCommunityBySlug(slug: string) {
  const row = await (await getDb()).prepare("SELECT * FROM communities WHERE slug = ?").get(slug) as CommunityRow | undefined;
  return row ? toCommunity(row) : null;
}

export async function saveCommunity(input: {
  id?: string;
  name: string;
  slug: string;
  city: string;
  summary: string;
  neighbourhoods: string;
  active: boolean;
}) {
  const db = (await getDb());
  const stamp = now();
  const slug = input.slug.trim();
  const existing = await db.prepare("SELECT id FROM communities WHERE slug = ?").get(slug) as { id: string } | undefined;
  if (existing && existing.id !== input.id) throw new AppError("That community URL is already in use.");
  if (input.id) {
    const current = await db.prepare("SELECT id FROM communities WHERE id = ?").get(input.id);
    if (!current) throw new AppError("Community not found.", 404);
    await db.prepare(`
      UPDATE communities
      SET name = ?, slug = ?, city = ?, summary = ?, neighbourhoods = ?, active = ?, updated_at = ?
      WHERE id = ?
    `).run(input.name.trim(), slug, input.city.trim(), input.summary.trim(), input.neighbourhoods.trim(), input.active ? 1 : 0, stamp, input.id);
    return input.id;
  }
  const id = crypto.randomUUID();
  const sort = (await db.prepare("SELECT COALESCE(MAX(sort_order), -1) AS n FROM communities").get() as { n: number }).n + 1;
  await db.prepare(`
    INSERT INTO communities (id, slug, name, city, summary, neighbourhoods, active, sort_order, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, slug, input.name.trim(), input.city.trim(), input.summary.trim(), input.neighbourhoods.trim(), input.active ? 1 : 0, sort, stamp, stamp);
  return id;
}

export async function deleteCommunity(id: string) {
  const result = await (await getDb()).prepare("DELETE FROM communities WHERE id = ?").run(id);
  if (result.rowsAffected === 0) throw new AppError("Community not found.", 404);
}

export async function listUpcomingProjects(): Promise<UpcomingProject[]> {
  const rows = await (await getDb())
    .prepare(`
      SELECT * FROM campaigns
      WHERE show_upcoming = 1 AND status != 'archived'
      ORDER BY COALESCE(starts_on, '9999-99-99'), name
    `)
    .all() as CampaignRow[];
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    neighbourhood: row.neighbourhood,
    city: row.city || "",
    communities: row.communities || "",
    summary: row.summary,
    startsOn: row.starts_on,
    endsOn: row.ends_on,
    distributionQty: row.distribution_qty || "",
    industries: row.industries || "",
    participationFee: row.participation_fee || "",
    status: row.status,
    href: row.status === "published" ? editionHref(row.slug, row.neighbourhood) : "",
  }));
}

export async function getPublicPlacement(id: string, preview: boolean) {
  const row = await (await getDb()).prepare("SELECT campaign_id FROM placements WHERE id = ?").get(id) as { campaign_id: string } | undefined;
  if (!row) return null;
  const campaign = await campaignById(row.campaign_id);
  if (!campaign) return null;
  const result = await publicFrom(campaign, preview);
  return { ...result, ad: result.ads.find((item) => item.id === id) || null };
}

export async function resolveCampaignSlug(community: string, edition: string) {
  for (const slug of [`${community}-${edition}`, edition]) {
    const row = await campaignBySlug(slug);
    if (row && communitySlugFor(row.slug, row.neighbourhood) === community) return row.slug;
  }
  return null;
}

export async function listDirectory(community: string) {
  return (await listPublicCampaigns()).filter(
    (edition) => communitySlugFor(edition.campaign.slug, edition.campaign.neighbourhood) === community,
  );
}

export type ResidentAd = PublicAd & {
  communityName: string;
  communitySlug: string;
  city: string;
  campaignId: string;
  area: string;
};

export async function residentGuide(currentOnly = true) {
  const records = await listCommunities(true);
  const editions = await listPublicCampaigns();
  const listings: ResidentAd[] = [];
  const communities: { slug: string; name: string; city: string }[] = [];
  for (const community of records) {
    const matched = editions.filter(
      (edition) =>
        communitySlugFor(edition.campaign.slug, edition.campaign.neighbourhood) === community.slug &&
        (!currentOnly || editionIsCurrent(edition.campaign.status, edition.campaign.endsOn)),
    );
    const ads = matched.flatMap((edition) =>
      edition.ads
        .filter((ad) => !ad.placeholder)
        .map((ad) => ({
          ...ad,
          communityName: community.name,
          communitySlug: community.slug,
          city: community.city || edition.campaign.city,
          campaignId: edition.campaign.id,
          area: edition.campaign.communities || community.neighbourhoods || edition.campaign.neighbourhood,
        })),
    );
    if (ads.length === 0) continue;
    communities.push({ slug: community.slug, name: community.name, city: community.city });
    listings.push(...ads);
  }
  return { listings, communities };
}

export async function getResidentAds(ids: string[]) {
  const wanted = [...new Set(ids.filter((id) => /^[a-zA-Z0-9_-]+$/.test(id)))].slice(0, 40);
  if (wanted.length === 0) return [];
  const found = new Map((await residentGuide(false)).listings.map((ad) => [ad.id, ad]));
  return wanted.flatMap((id) => found.get(id) || []);
}

export function mediaFile(filename: string) {
  const full = resolveMediaPath(filename);
  return full && fs.existsSync(full) ? full : null;
}

export async function nextRotatedOrder(
  campaignId: string,
  placementIds: string[],
  simulate = false,
  unitsById?: Record<string, number> | Map<string, number>,
) {
  return assignRotatedOrder((await getDb()), campaignId, placementIds, { simulate, unitsById });
}

export async function previewRotatedOrder(
  campaignId: string,
  placementIds: string[],
  unitsById?: Record<string, number> | Map<string, number>,
) {
  return peekRotation((await getDb()), campaignId, placementIds, unitsById);
}
