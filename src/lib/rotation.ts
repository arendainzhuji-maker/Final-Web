import { createHash } from "crypto";
import { chunkIds } from "./postcard-layout";

/** Stable hash of the participating roster so rotation cycles reset when the cast changes. */
export function rosterFingerprint(ids: string[]) {
  const normalized = [...ids].filter(Boolean).sort().join("|");
  return createHash("sha256").update(normalized).digest("hex").slice(0, 24);
}

/**
 * Balanced cyclic rotation: for N businesses and session index S,
 * business i lands at position (i + S) % N.
 * Over a full cycle of N sessions, every business occupies every position once.
 */
export function rotateIds(ids: string[], sessionIndex: number) {
  if (ids.length === 0) return [];
  const n = ids.length;
  const shift = ((sessionIndex % n) + n) % n;
  return ids.map((_, index) => ids[(index - shift + n) % n]);
}

/**
 * Postcard-aware fair rotation.
 *
 * For a 16-business campaign (four postcards of four):
 * - Sessions 0–3 rotate which postcard appears first (1→2→3→4, 2→3→4→1, …).
 * - After each complete postcard-order cycle, advertisement slots within each
 *   postcard shift by one position.
 * - Over a full 16-session cycle with an unchanged roster, each business
 *   occupies each of the 16 absolute positions once.
 *
 * Incomplete final postcard groups adapt naturally (no empty slots filled).
 */
export function fairRotateIds(ids: string[], sessionIndex: number, perCard = 4) {
  if (ids.length === 0) return [];
  if (ids.length <= perCard) {
    return rotateIds(ids, sessionIndex);
  }

  const groups = chunkIds(ids, perCard);
  const groupCount = groups.length;
  const postcardShift = ((sessionIndex % groupCount) + groupCount) % groupCount;
  const positionShift = Math.floor(sessionIndex / groupCount);

  const orderedGroups = groups.map((_, index) => groups[(index + postcardShift) % groupCount]);

  return orderedGroups.flatMap((group) => {
    if (group.length <= 1) return group;
    const shift = ((positionShift % group.length) + group.length) % group.length;
    return group.map((_, index) => group[(index + shift) % group.length]);
  });
}

/**
 * Rotate unique businesses while giving double-space advertisers twice the weight
 * in the underlying cycle, then collapse back to one entry per business.
 */
export function fairRotateWeighted(ids: string[], unitsById: Record<string, number> | Map<string, number>, sessionIndex: number, perCard = 4) {
  if (ids.length === 0) return [];
  const lookup = unitsById instanceof Map ? unitsById : new Map(Object.entries(unitsById));
  const expanded = ids.flatMap((id) => {
    const units = lookup.get(id) === 2 ? 2 : 1;
    return Array.from({ length: units }, () => id);
  });
  const rotated = fairRotateIds(expanded, sessionIndex, perCard);
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const id of rotated) {
    if (seen.has(id)) continue;
    seen.add(id);
    unique.push(id);
  }
  return unique;
}
