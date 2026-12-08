import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { adAspectStyle, adShape, adSrcSet, mediaUrl } from "./ad-media";

describe("adShape", () => {
  it("classifies common advertisement proportions", () => {
    assert.equal(adShape(1200, 900), "landscape");
    assert.equal(adShape(800, 1100), "portrait");
    assert.equal(adShape(1000, 1000), "square");
    assert.equal(adShape(1600, 700), "wide");
    assert.equal(adShape(null, 900), "unknown");
  });
});

describe("mediaUrl", () => {
  it("adds proportion-safe width variants for raster ads", () => {
    assert.equal(mediaUrl("ad.png", 800), "/api/media/ad.png?w=800");
    assert.equal(mediaUrl("ad.svg", 800), "/api/media/ad.svg");
  });
});

describe("adSrcSet", () => {
  it("builds responsive sources for raster advertisements", () => {
    const set = adSrcSet("business.jpg");
    assert.match(set || "", /business\.jpg\?w=800 800w/);
    assert.equal(adSrcSet("logo.svg"), undefined);
  });
});

describe("adAspectStyle", () => {
  it("returns CSS aspect-ratio from stored artwork dimensions", () => {
    assert.deepEqual(adAspectStyle(800, 1100), { aspectRatio: "800 / 1100" });
    assert.equal(adAspectStyle(null, 1100), undefined);
  });
});
