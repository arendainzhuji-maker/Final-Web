import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { aspectMatches, IMAGE_STANDARDS, proportionWarning } from "./image-standards";

describe("image standards", () => {
  it("defines the required postcard and media formats", () => {
    assert.equal(IMAGE_STANDARDS.postcardAd.width, 1200);
    assert.equal(IMAGE_STANDARDS.postcardAd.height, 600);
    assert.equal(IMAGE_STANDARDS.businessCover.ratio, "16:9");
    assert.equal(IMAGE_STANDARDS.logo.width, 500);
    assert.equal(IMAGE_STANDARDS.profileBackground.ratio, "3:1");
    assert.equal(IMAGE_STANDARDS.teamPhoto.ratio, "4:5");
  });

  it("accepts matching proportions and warns on mismatch", () => {
    assert.equal(aspectMatches(1200, 600, IMAGE_STANDARDS.postcardAd), true);
    assert.equal(aspectMatches(800, 1100, IMAGE_STANDARDS.postcardAd), false);
    assert.match(proportionWarning(800, 1100, "postcardAd") || "", /1200 × 600/);
    assert.equal(proportionWarning(1200, 600, "postcardAd"), null);
  });
});
