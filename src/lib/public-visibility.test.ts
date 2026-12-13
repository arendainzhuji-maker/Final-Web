import assert from "node:assert/strict";
import { test } from "node:test";
import { isTemporarilyHiddenAdvertiser, isSurfaceSociety } from "./public-visibility";

test("temporarily hides Crack Buster Concrete without suppressing other concrete trades", () => {
  assert.equal(isTemporarilyHiddenAdvertiser("Crack Buster Concrete Inc."), true);
  assert.equal(isTemporarilyHiddenAdvertiser(" crack-buster concrete inc "), true);
  assert.equal(isTemporarilyHiddenAdvertiser("Concrete Innovation"), false);
  assert.equal(isTemporarilyHiddenAdvertiser("Surface Society Epoxy Coatings"), false);
});

test("recognizes Surface Society business listings", () => {
  assert.equal(isSurfaceSociety("Surface Society Epoxy Coatings"), true);
  assert.equal(isSurfaceSociety("Surface Society"), true);
  assert.equal(isSurfaceSociety("Surface Experts"), false);
});
