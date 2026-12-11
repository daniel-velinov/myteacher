import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { calculate, matchesWorkbookAnswer, sumOrDifference } from "../src/math/extra-exercise.ts";
import { extraPages, extraUnits } from "../src/math/extra-pages.ts";

test("the supplemental workbook covers printed pages 3 through 50 with no gaps", () => {
  const pageNumbers = Array.from({ length: 48 }, (_, index) => index + 3);
  assert.deepEqual(extraPages.map(({ page }) => page), pageNumbers);
  assert.deepEqual(extraUnits.flatMap(({ first, last }) =>
    Array.from({ length: last - first + 1 }, (_, index) => first + index)), pageNumbers);
  for (const { page, exercises } of extraPages) {
    assert.ok(existsSync(new URL(`../public/math-extra/${page}.webp`, import.meta.url)));
    assert.ok(exercises.some(({ fields }) => fields.length > 0), `Page ${page}`);
    for (const { task, prompt, fields, solution } of exercises) {
      assert.ok(task && prompt && solution.every(Boolean) && solution.length > 0);
      for (const { label, answer, options } of fields) {
        assert.ok(label && answer);
        if (options) assert.ok(options.includes(answer), `${page}, ${task}`);
      }
    }
  }
  assert.equal(existsSync(new URL("../public/math-extra/51.webp", import.meta.url)), false);
});

test("worked arithmetic respects parentheses and evaluates successive subtractions from left to right", () => {
  assert.equal(sumOrDifference("61−(32+29)"), 0);
  assert.equal(sumOrDifference("(24+76)−(62−35)"), 73);
  assert.equal(sumOrDifference("48−8−20"), 20);
  assert.deepEqual(calculate("№ 15", "61−(32+29) (45+37)−24").solution, [
    "61 − (32 + 29) = 61 − 61 = 0",
    "(45 + 37) − 24 = 82 − 24 = 58",
  ]);
  assert.deepEqual(calculate("№ 1", "38+7 72−43").solution, [
    "38 + 7 = 38 + 2 + 5 = 40 + 5 = 45",
    "72 − 43 = 72 − 40 − 3 = 32 − 3 = 29",
  ]);
});

test("workbook answers accept typical spacing, list delimiters and equivalent minus signs", () => {
  assert.ok(matchesWorkbookAnswer(" 14, 15; 16   17 ", "14 15 16 17"));
  assert.ok(matchesWorkbookAnswer("32 − 1", "32-1"));
  assert.ok(matchesWorkbookAnswer(" Б ", "б"));
  assert.ok(matchesWorkbookAnswer("0", "0"));
  assert.ok(!matchesWorkbookAnswer(" ", "0"));
  assert.ok(!matchesWorkbookAnswer("15 14 16 17", "14 15 16 17"));
});
