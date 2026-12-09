import type { SqlDatabase } from "./sql";
import { fairRotateIds, fairRotateWeighted, rosterFingerprint } from "./rotation";

type RotationRow = {
  campaign_id: string;
  roster_hash: string;
  counter: number;
  updated_at: string;
};

export async function ensureRotationTable(db: SqlDatabase) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS campaign_rotations (
      campaign_id TEXT PRIMARY KEY,
      roster_hash TEXT NOT NULL,
      counter INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );
  `);
}

/**
 * Atomically advance the campaign rotation counter for the current roster
 * and return the ordered placement ids for this browsing session.
 * Pass simulate=true to preview the next order without mutating the counter.
 * Optional unitsById gives double-space advertisers twice the rotation weight.
 */
export async function assignRotatedOrder(
  db: SqlDatabase,
  campaignId: string,
  placementIds: string[],
  options: { simulate?: boolean; unitsById?: Record<string, number> | Map<string, number> } = {},
) {
  await ensureRotationTable(db);
  const ids = [...placementIds];
  if (ids.length === 0) return { order: [] as string[], sessionIndex: 0, rosterHash: "", counter: 0 };

  const hash = rosterFingerprint(ids);
  const stamp = new Date().toISOString();
  const existing = await db.prepare("SELECT * FROM campaign_rotations WHERE campaign_id = ?").get<RotationRow>(campaignId);
  const orderFor = (sessionIndex: number) =>
    options.unitsById ? fairRotateWeighted(ids, options.unitsById, sessionIndex) : fairRotateIds(ids, sessionIndex);

  if (options.simulate) {
    const counter = !existing || existing.roster_hash !== hash ? 0 : existing.counter;
    return { order: orderFor(counter), sessionIndex: counter, rosterHash: hash, counter };
  }

  const next = await db.transaction(async () => {
    if (!existing || existing.roster_hash !== hash) {
      await db.prepare(
        `INSERT INTO campaign_rotations (campaign_id, roster_hash, counter, updated_at)
         VALUES (?, ?, 1, ?)
         ON CONFLICT(campaign_id) DO UPDATE SET roster_hash = excluded.roster_hash, counter = 1, updated_at = excluded.updated_at`,
      ).run(campaignId, hash, stamp);
      return 0;
    }
    await db.prepare("UPDATE campaign_rotations SET counter = counter + 1, updated_at = ? WHERE campaign_id = ?").run(stamp, campaignId);
    return existing.counter;
  })();

  return { order: orderFor(next), sessionIndex: next, rosterHash: hash, counter: next + 1 };
}

export async function peekRotation(
  db: SqlDatabase,
  campaignId: string,
  placementIds: string[],
  unitsById?: Record<string, number> | Map<string, number>,
) {
  return assignRotatedOrder(db, campaignId, placementIds, { simulate: true, unitsById });
}
