import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { englishRoomStarters, startersSets } from "../src/english/starters.ts";

test("the English practice section contains the three requested Starters sets and their art", () => {
  assert.deepEqual(startersSets.map(({ part, number, questions }) => [part, number, questions.length]), [
    [1, "01", 10], [1, "02", 10], [2, "01", 5],
  ]);
  assert.equal(englishRoomStarters, "https://www.english-room.com/cefr/#starters");
  for (const set of startersSets) {
    for (const [index, question] of set.questions.entries()) {
      assert.ok(question.statement && question.explanation);
      assert.ok(["Yes", "No"].includes(question.answer));
      const picture = set.scene ?? question.picture;
      assert.ok(picture?.alt);
      assert.ok(existsSync(new URL(`../public${picture.src}`, import.meta.url)));
      assert.equal(picture.tile, set.part === 1 ? index : undefined);
    }
  }
});
