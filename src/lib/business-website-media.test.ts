import assert from "node:assert/strict";
import { test } from "node:test";
import { BUSINESS_WEBSITE_MEDIA, getBusinessWebsiteMedia } from "./business-website-media";

test("the current Edmonton campaign has media records for all 12 advertisers", () => {
  assert.equal(Object.keys(BUSINESS_WEBSITE_MEDIA).length, 12);
  assert.equal(getBusinessWebsiteMedia("does-not-exist"), undefined);
  assert.equal(BUSINESS_WEBSITE_MEDIA["94114628-deb8-4d65-981f-1dfaeb9e7c82"].photos.length, 0);
});

test("each verified image is a well-formed, descriptively labelled HTTPS resource", () => {
  for (const [id, media] of Object.entries(BUSINESS_WEBSITE_MEDIA)) {
    assert.match(id, /^[a-f0-9-]{36}$/);
    assert.ok(media.name.length > 2);
    assert.equal(new URL(media.website).protocol, "https:");
    const seen = new Set<string>();
    for (const photo of media.photos) {
      assert.equal(new URL(photo.src).protocol, "https:");
      assert.ok(photo.alt.trim().length >= 12, `Missing alt text for ${media.name}`);
      assert.ok(photo.label.trim().length > 2);
      assert.ok(!seen.has(photo.src), `Duplicate source photo for ${media.name}`);
      seen.add(photo.src);
    }
  }
});
