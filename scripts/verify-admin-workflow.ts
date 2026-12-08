import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  archiveCampaign,
  attachImage,
  createCampaign,
  getDb,
  getPublicBySlug,
  getPublicPlacement,
  publishCampaign,
  savePlacement,
  updateCampaign,
  uploadDir,
} from "../src/lib/db";
import { phoneHref, publicWebsite, websiteAction } from "../src/lib/offer-action";

const stamp = Date.now();
const name = `Audit Temp ${stamp}`;
const slug = `audit-temp-${stamp}`;
const campaignId = createCampaign({
  name,
  neighbourhood: "Audit Neighbourhood",
  startsOn: "2026-01-01",
  endsOn: "2026-12-31",
});

savePlacement({
  campaignId,
  position: 1,
  name: "Sparse Local Studio",
  category: "Professional",
  destinationUrl: "",
  active: true,
  offerExpiresOn: "",
  offerStartsOn: "",
  description: "",
  offerHeadline: "",
  offerDetails: "",
  offerInstructions: "",
  offerCode: "",
  offerTerms: "",
  exclusiveKind: "",
  offerCta: "",
  offerBookingUrl: "",
  offerRedemption: "",
  contactEmail: "",
  phone: "",
  instagram: "",
  facebook: "",
});

const placement = getDb()
  .prepare("SELECT id, image_path FROM placements WHERE campaign_id = ? AND position = 1")
  .get(campaignId) as { id: string; image_path: string | null };
assert.ok(placement?.id, "placement should be created");

fs.mkdirSync(uploadDir(), { recursive: true });
const filename = `audit-${stamp}.png`;
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);
fs.writeFileSync(path.join(uploadDir(), filename), png);
attachImage({
  campaignId,
  position: 1,
  placementId: placement.id,
  filename,
  mime: "image/png",
  width: 1,
  height: 1,
  originalFilename: "audit.png",
});

updateCampaign(campaignId, {
  name,
  slug,
  neighbourhood: "Audit Neighbourhood",
  eyebrow: "Local businesses",
  headline: "Audit campaign",
  summary: "Temporary audit campaign for workflow verification.",
  communities: "Audit Neighbourhood",
  startsOn: "2026-01-01",
  endsOn: "2026-12-31",
  headlineB: "",
  city: "Edmonton",
  distributionQty: "",
  industries: "",
  participationFee: "",
  showUpcoming: false,
});

const draftPublic = getPublicPlacement(placement.id, false);
assert.ok(draftPublic?.unavailable || !draftPublic?.ad, "draft campaign must not expose placements publicly");

publishCampaign(campaignId);

const published = getPublicPlacement(placement.id, false);
assert.ok(published && !published.unavailable && published.ad, "published sparse placement should be publicly readable");
assert.equal(published!.ad!.name, "Sparse Local Studio");
assert.equal(websiteAction(published!.ad!), null);
assert.equal(phoneHref(published!.ad!.phone), "");
assert.equal(publicWebsite(published!.ad!.destinationUrl), "");

const edition = getPublicBySlug(slug, false);
assert.ok(edition && !edition.unavailable, "published campaign should appear by slug");
assert.ok(edition!.ads.some((ad) => ad.id === placement.id), "sparse ad should appear in campaign guide data");

archiveCampaign(campaignId);
const archived = getPublicPlacement(placement.id, false);
assert.ok(archived && archived.ad, "archived campaigns remain readable when a published snapshot exists");

// Cleanup only the temporary audit records created by this script.
const image = getDb().prepare("SELECT image_path FROM placements WHERE id = ?").get(placement.id) as { image_path: string | null } | undefined;
getDb().prepare("DELETE FROM placements WHERE campaign_id = ?").run(campaignId);
getDb().prepare("DELETE FROM campaigns WHERE id = ?").run(campaignId);
if (image?.image_path) {
  const full = path.join(uploadDir(), image.image_path);
  if (fs.existsSync(full)) fs.rmSync(full);
}
const gone = getPublicPlacement(placement.id, false);
assert.equal(gone, null);

console.log("Admin create → publish → sparse profile → archive → cleanup workflow OK");
