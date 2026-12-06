import assert from "node:assert/strict";
import test from "node:test";
import { lessons, lessonUrl, sections } from "../src/math/catalog.ts";
import { lessonMaterial } from "../src/math/questions.ts";

test("covers the numbered textbook lessons and both practice pages in order", () => {
  assert.equal(lessons.length, 114);
  assert.equal(new Set(lessons.map(({ id }) => lessonUrl(id))).size, 114);
  assert.deepEqual(lessons.slice(0, 112).map(({ number }) => number), Array.from({ length: 112 }, (_, i) => i + 1));
  assert.deepEqual(sections.map(({ first }) => lessons[first - 1].page), [7, 14, 24, 40, 58, 114]);
  assert.deepEqual(lessons.slice(-2).map(({ page }) => page), [120, 121]);
});

test("every lesson has an example and six playable questions across repeat attempts", () => {
  for (const lesson of lessons) {
    for (let attempt = 0; attempt < 30; attempt++) {
      const { guide, example, questions } = lessonMaterial(lesson, attempt);
      assert.ok(guide.length);
      assert.equal(questions.length, 6);
      for (const question of [...questions, example]) {
        assert.ok(question.prompt && question.hint && question.explanation, lesson.title);
        for (const text of [question.prompt, question.display ?? "", question.hint, question.explanation]) {
          assert.doesNotMatch(text, /[\d?)]+\s*[·⋅∙*]\s*[(?\d]/u, lesson.title);
        }
        if (question.kind === "choice") {
          assert.equal(new Set(question.options).size, question.options.length, lesson.title);
          assert.ok(question.options.includes(question.answer), lesson.title);
        } else if (question.kind === "place") {
          assert.ok(question.answer.every((digit) => Number.isInteger(digit) && digit >= 0 && digit <= 9));
          assert.ok(question.prompt.includes(String(question.answer[0] * 10 + question.answer[1])));
        } else if (question.kind === "sort") {
          assert.equal(new Set(question.options).size, question.options.length);
          assert.deepEqual(question.answer, [...question.options].sort((a, b) => a - b));
        } else {
          assert.ok(Number.isInteger(question.answer) && question.answer >= 0, lesson.title);
          assert.equal(new Set(question.options).size, 3, lesson.title);
          assert.ok(question.options.includes(question.answer), lesson.title);
          assert.ok(question.options.every((option) => Number.isInteger(option) && option >= 0), lesson.title);
          const [low, middle, high] = [...question.options].sort((a, b) => a - b);
          const minimumGap = question.answer >= 20 ? 6 : 2;
          assert.ok(middle - low >= minimumGap && high - middle >= minimumGap, lesson.title);
        }
      }
    }
  }
});

test("64 minus 21 offers the result and two distinct calculation mistakes", () => {
  const question = lessons.flatMap((lesson) => lessonMaterial(lesson).questions)
    .find((item) => item.display === "64 − 21 = ?");
  assert.equal(question?.kind, "number");
  assert.equal(question.answer, 43);
  assert.deepEqual(new Set(question.options), new Set([43, 63, 85]));
});

test("arithmetic expressions match their answer and division is exact", () => {
  const match = /^(\d+) ([+−×:]) (\d+) = \?$/;
  let checked = 0;
  for (const lesson of lessons) {
    for (const question of lessonMaterial(lesson).questions) {
      const parts = question.display?.match(match);
      if (!parts) continue;
      const [, left, operation, right] = parts;
      const a = Number(left);
      const b = Number(right);
      const answers: Record<string, number> = { "+": a + b, "−": a - b, "×": a * b, ":": a / b };
      assert.equal(Number(question.answer), answers[operation], question.display);
      assert.ok(Number.isInteger(answers[operation]));
      checked++;
    }
  }
  assert.ok(checked > 200);
});

test("replaying a lesson changes the exercise while keeping the same skill", () => {
  const multiplicationBySeven = lessons[86];
  const initial = lessonMaterial(multiplicationBySeven);
  const retry = lessonMaterial(multiplicationBySeven, 1);
  assert.notDeepEqual(initial.questions, retry.questions);
  for (const question of [...initial.questions, ...retry.questions]) {
    assert.match(question.display ?? "", / × 7 = \?$/);
  }
});

test("the 3, 6, and 9 tables use the multiplication sign in the question and feedback", () => {
  const lesson = lessons.find(({ title }) => title === "Таблиците на 3, 6 и 9");
  assert.ok(lesson);
  const [question] = lessonMaterial(lesson).questions;
  assert.equal(question.display, "2 × 3 = ?");
  assert.equal(question.explanation, "2 × 3 = 6");
});
