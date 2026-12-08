import assert from "node:assert/strict";
import test from "node:test";
import {
  isValidPageSlug,
  publicationVisibilities,
  slugifyTitle,
} from "../lib/publishing.js";

test("normalizes page titles into readable slugs", () => {
  assert.equal(slugifyTitle("Maïa's Birthday!"), "maia-s-birthday");
  assert.equal(slugifyTitle("   "), "birthday-page");
  assert.equal(slugifyTitle("A".repeat(80)).length, 60);
});

test("accepts only bounded lowercase URL slugs", () => {
  assert.equal(isValidPageSlug("maias-birthday"), true);
  for (const slug of ["ab", "-birthday", "birthday-", "two--words", "Uppercase", "a".repeat(61)]) {
    assert.equal(isValidPageSlug(slug), false, `Expected ${slug} to be rejected`);
  }
});

test("limits publication visibility to the supported options", () => {
  assert.deepEqual(publicationVisibilities, ["public", "unlisted", "private"]);
});
