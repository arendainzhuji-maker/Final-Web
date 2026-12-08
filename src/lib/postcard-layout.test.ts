import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { adUnitCount, packByAdUnits, postcardPageMeta, preferDoublesFirst } from "./postcard-layout";

describe("packByAdUnits", () => {
  it("packs four singles onto one postcard", () => {
    const items = [1, 2, 3, 4].map((id) => ({ id, adUnits: 1 as const }));
    const pages = packByAdUnits(items);
    assert.equal(pages.length, 1);
    assert.deepEqual(
      pages[0].map((item) => item.id),
      [1, 2, 3, 4],
    );
  });

  it("packs one double with two singles and puts the double first", () => {
    const items = [
      { id: "s1", adUnits: 1 },
      { id: "d1", adUnits: 2 },
      { id: "s2", adUnits: 1 },
      { id: "s3", adUnits: 1 },
    ];
    const pages = packByAdUnits(items);
    assert.equal(pages.length, 2);
    assert.deepEqual(
      pages[0].map((item) => item.id),
      ["d1", "s1", "s2"],
    );
    assert.equal(adUnitCount(pages[0][0].adUnits), 2);
    assert.deepEqual(
      pages[1].map((item) => item.id),
      ["s3"],
    );
  });

  it("packs two doubles onto one postcard", () => {
    const items = [
      { id: "d1", adUnits: 2 },
      { id: "d2", adUnits: 2 },
      { id: "s1", adUnits: 1 },
    ];
    const pages = packByAdUnits(items);
    assert.equal(pages.length, 2);
    assert.deepEqual(
      pages[0].map((item) => item.id),
      ["d1", "d2"],
    );
    assert.deepEqual(
      pages[1].map((item) => item.id),
      ["s1"],
    );
  });

  it("never duplicates businesses across pages", () => {
    const items = [
      { id: "a", adUnits: 2 },
      { id: "b", adUnits: 1 },
      { id: "c", adUnits: 2 },
      { id: "d", adUnits: 1 },
      { id: "e", adUnits: 1 },
      { id: "f", adUnits: 1 },
    ];
    const pages = packByAdUnits(items);
    const flat = pages.flat().map((item) => item.id);
    assert.equal(flat.length, items.length);
    assert.equal(new Set(flat).size, items.length);
  });
});

describe("preferDoublesFirst", () => {
  it("moves doubles ahead of singles", () => {
    const ordered = preferDoublesFirst([
      { id: "s", adUnits: 1 },
      { id: "d", adUnits: 2 },
    ]);
    assert.deepEqual(
      ordered.map((item) => item.id),
      ["d", "s"],
    );
  });
});

describe("postcardPageMeta", () => {
  it("marks incomplete slides as partial", () => {
    const meta = postcardPageMeta([{ adUnits: 2 }, { adUnits: 1 }]);
    assert.equal(meta.units, 3);
    assert.equal(meta.partial, true);
    assert.match(meta.className, /is-partial/);
  });
});
