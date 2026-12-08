import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { phoneHref, publicWebsite, websiteAction } from "./offer-action";

describe("websiteAction (server-safe)", () => {
  it("returns Visit Website for a safe public URL", () => {
    assert.equal(websiteAction({ destinationUrl: "https://bakery.example.ca", category: "Food" }), "Visit Website");
  });

  it("returns Request a Quote for home-service categories", () => {
    assert.equal(websiteAction({ destinationUrl: "https://plumber.example.ca", category: "Home services" }), "Request a Quote");
  });

  it("returns null when the destination is missing or unsafe", () => {
    assert.equal(websiteAction({ destinationUrl: "", category: "Food" }), null);
    assert.equal(websiteAction({ destinationUrl: "javascript:alert(1)", category: "Food" }), null);
    assert.equal(websiteAction({ destinationUrl: "ftp://files.example.ca", category: "Food" }), null);
    assert.equal(websiteAction({ destinationUrl: "https://example.com/shop", category: "Food" }), null);
  });
});

describe("phoneHref", () => {
  it("builds tel links only for valid phone numbers", () => {
    assert.equal(phoneHref("780-555-0199"), "tel:7805550199");
    assert.equal(phoneHref("+1 (780) 555-0199"), "tel:+17805550199");
    assert.equal(phoneHref("555-0199"), "");
    assert.equal(phoneHref(null), "");
    assert.equal(phoneHref("not-a-phone"), "");
  });
});

describe("publicWebsite", () => {
  it("allows only safe http(s) destinations", () => {
    assert.equal(publicWebsite("https://ok.example.ca"), "https://ok.example.ca");
    assert.equal(publicWebsite("http://ok.example.ca"), "http://ok.example.ca");
    assert.equal(publicWebsite(null), "");
    assert.equal(publicWebsite("not a url"), "");
    assert.equal(publicWebsite("https://user:pass@ok.example.ca"), "");
  });
});
