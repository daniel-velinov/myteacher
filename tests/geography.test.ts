import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import credits from "../src/games/geography-credits.json" with { type: "json" };
import { geographyChallenges, geographyPlaces, geographyRoutes, rotateGeographyOptions } from "../src/games/geography.ts";

test("the geography game offers six mixed routes through 18 sourced places", () => {
  assert.equal(geographyRoutes.length, 6);
  assert.equal(geographyChallenges.length, 36);
  const places = Object.keys(geographyPlaces) as (keyof typeof geographyPlaces)[];
  assert.equal(places.length, 18);
  assert.deepEqual(new Set(Object.keys(credits)), new Set(places));
  for (const place of places) {
    assert.ok(existsSync(new URL(`../public/geography/${place}.webp`, import.meta.url)), place);
    assert.ok(credits[place].author && credits[place].file && credits[place].licenseUrl.startsWith("https://"));
  }
  const photoQuestions = geographyChallenges.flatMap(({ challenge }) => challenge.kind === "choice" ? [challenge.place] : []);
  assert.equal(photoQuestions.length, places.length);
  assert.deepEqual(new Set(photoQuestions), new Set(places));
  for (const { challenges } of geographyRoutes) {
    assert.deepEqual(challenges.map(({ kind }) => kind), ["choice", "match", "choice", "puzzle", "choice", "puzzle"]);
    for (const challenge of challenges) {
      if (challenge.kind === "match") {
        assert.equal(new Set(challenge.places.map((place) => geographyPlaces[place].location)).size, 3);
        assert.notDeepEqual(rotateGeographyOptions(challenge.places, 1), challenge.places);
        continue;
      }
      assert.equal(new Set(challenge.options).size, 3);
      assert.ok(challenge.options.includes(challenge.place));
      for (let offset = 0; offset < 3; offset++) {
        assert.deepEqual(new Set(rotateGeographyOptions(challenge.options, offset)), new Set(challenge.options));
      }
      if (challenge.kind === "choice") {
        assert.equal(new Set(challenge.options.map((place) => geographyPlaces[place][challenge.askFor])).size, 3);
      } else {
        assert.ok(Number.isInteger(challenge.tile) && challenge.tile >= 0 && challenge.tile < 6);
      }
    }
  }
});
