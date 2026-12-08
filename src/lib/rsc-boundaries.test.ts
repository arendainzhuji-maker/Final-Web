import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const root = path.resolve(__dirname, "..");

describe("RSC / client boundaries", () => {
  it("business profile page stays a server component without Directory websiteAction", () => {
    const source = fs.readFileSync(path.join(root, "app/(site)/local/business/[id]/page.tsx"), "utf8");
    assert.doesNotMatch(source, /websiteAction.*from ["']@\/components\/Directory["']/);
    assert.doesNotMatch(source, /^["']use client["']/m);
  });

  it("profile-appearance imports websiteAction from the server-safe module", () => {
    const source = fs.readFileSync(path.join(root, "lib/profile-appearance.ts"), "utf8");
    assert.match(source, /websiteAction.*from ["']\.\/offer-action["']/);
    assert.doesNotMatch(source, /["']use client["']/);
  });

  it("Directory does not re-export websiteAction from the client bundle", () => {
    const source = fs.readFileSync(path.join(root, "components/Directory.tsx"), "utf8");
    assert.match(source, /^["']use client["']/m);
    assert.doesNotMatch(source, /export\s*\{\s*websiteAction\s*\}/);
  });

  it("offer-action stays free of client directives and browser globals", () => {
    const source = fs.readFileSync(path.join(root, "lib/offer-action.ts"), "utf8");
    assert.doesNotMatch(source, /["']use client["']/);
    assert.doesNotMatch(source, /\bwindow\b|\bdocument\b|\blocalStorage\b/);
  });
});
