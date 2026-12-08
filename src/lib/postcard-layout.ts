export function chunkIds<T>(items: T[], size = 4): T[][] {
  if (items.length === 0) return [];
  const pages: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    pages.push(items.slice(index, index + size));
  }
  return pages;
}

export function postcardCount(total: number, perCard = 4) {
  if (total <= 0) return 0;
  return Math.ceil(total / perCard);
}

/** Normalize purchased advertisement size to 1 (single) or 2 (double). */
export function adUnitCount(value: number | null | undefined) {
  return value === 2 ? 2 : 1;
}

function pageUnits<T extends { adUnits?: number | null }>(page: T[]) {
  return page.reduce((sum, item) => sum + adUnitCount(item.adUnits), 0);
}

/** Prefer doubles first so they occupy the top row within a packed postcard. */
export function preferDoublesFirst<T extends { adUnits?: number | null }>(page: T[]) {
  return [...page].sort((a, b) => adUnitCount(b.adUnits) - adUnitCount(a.adUnits));
}

/**
 * Pack businesses onto postcard pages by purchased advertisement units.
 * Capacity defaults to 4 units (four singles, one double + two singles, or two doubles).
 * Within each page, doubles are ordered first for top-row placement.
 */
export function packByAdUnits<T extends { adUnits?: number | null }>(items: T[], capacity = 4): T[][] {
  if (items.length === 0) return [];
  const remaining = [...items];
  const pages: T[][] = [];

  while (remaining.length > 0) {
    const page: T[] = [];
    let used = 0;
    let index = 0;

    while (index < remaining.length) {
      const units = adUnitCount(remaining[index].adUnits);
      if (used + units > capacity) {
        index += 1;
        continue;
      }
      page.push(remaining.splice(index, 1)[0]);
      used += units;
      if (used >= capacity) break;
    }

    if (page.length === 0) {
      page.push(remaining.shift()!);
    }

    pages.push(preferDoublesFirst(page));
  }

  return pages;
}

export function postcardPageMeta<T extends { adUnits?: number | null }>(page: T[]) {
  const units = pageUnits(page);
  const doubles = page.filter((item) => adUnitCount(item.adUnits) === 2).length;
  const singles = page.length - doubles;
  const partial = units < 4;
  return {
    units,
    doubles,
    singles,
    partial,
    className: [
      "cg-grid",
      `cg-units-${units}`,
      `cg-doubles-${doubles}`,
      `cg-singles-${singles}`,
      partial ? "is-partial" : "is-full",
    ].join(" "),
  };
}
