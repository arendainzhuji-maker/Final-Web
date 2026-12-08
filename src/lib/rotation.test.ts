import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fairRotateIds, fairRotateWeighted, rotateIds, rosterFingerprint } from "./rotation";

describe("fairRotateIds", () => {
  const ids = Array.from({ length: 16 }, (_, index) => `b${index + 1}`);

  it("rotates which postcard appears first across four sessions", () => {
    const firstCards = [0, 1, 2, 3].map((session) => fairRotateIds(ids, session).slice(0, 4));
    assert.deepEqual(firstCards[0], ["b1", "b2", "b3", "b4"]);
    assert.deepEqual(firstCards[1], ["b5", "b6", "b7", "b8"]);
    assert.deepEqual(firstCards[2], ["b9", "b10", "b11", "b12"]);
    assert.deepEqual(firstCards[3], ["b13", "b14", "b15", "b16"]);
  });

  it("shifts within-postcard positions after a full postcard cycle", () => {
    assert.deepEqual(fairRotateIds(ids, 0).slice(0, 4), ["b1", "b2", "b3", "b4"]);
    assert.deepEqual(fairRotateIds(ids, 4).slice(0, 4), ["b2", "b3", "b4", "b1"]);
  });

  it("gives each business every absolute position once over 16 sessions", () => {
    const positions = new Map<string, Set<number>>();
    for (const id of ids) positions.set(id, new Set());
    for (let session = 0; session < 16; session += 1) {
      const order = fairRotateIds(ids, session);
      order.forEach((id, index) => positions.get(id)!.add(index));
    }
    for (const id of ids) {
      assert.equal(positions.get(id)!.size, 16, `${id} should visit all 16 positions`);
    }
  });

  it("adapts incomplete postcard groups without fabricating empty slots", () => {
    const fourteen = ids.slice(0, 14);
    const order = fairRotateIds(fourteen, 0);
    assert.equal(order.length, 14);
    assert.deepEqual(order.slice(12), ["b13", "b14"]);
  });

  it("falls back to cyclic rotation for a single postcard", () => {
    const four = ["a", "b", "c", "d"];
    assert.deepEqual(fairRotateIds(four, 1), rotateIds(four, 1));
  });
});

describe("rosterFingerprint", () => {
  it("is stable regardless of input order", () => {
    assert.equal(rosterFingerprint(["a", "b", "c"]), rosterFingerprint(["c", "a", "b"]));
  });
});

describe("fairRotateWeighted", () => {
  it("returns each unique business once while weighting doubles", () => {
    const ids = ["a", "b", "c"];
    const units = { a: 2, b: 1, c: 1 };
    const order = fairRotateWeighted(ids, units, 0);
    assert.equal(order.length, 3);
    assert.deepEqual([...order].sort(), ["a", "b", "c"]);
  });

  it("keeps double advertisers earlier more often across a short cycle", () => {
    const ids = ["single", "double"];
    const units = { single: 1, double: 2 };
    let doubleFirst = 0;
    for (let session = 0; session < 6; session += 1) {
      if (fairRotateWeighted(ids, units, session)[0] === "double") doubleFirst += 1;
    }
    assert.ok(doubleFirst >= 3, `expected double to lead often, got ${doubleFirst}`);
  });
});
