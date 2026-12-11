import assert from "node:assert/strict";
import test from "node:test";
import { bulgarianLessons, bulgarianLessonUrl, bulgarianSections } from "../src/bulgarian/catalog.ts";
import { bulgarianMaterial, draftFor } from "../src/bulgarian/questions.ts";

test("the Bulgarian catalog maps all 101 entries to the textbook's printed pages", () => {
  assert.equal(bulgarianLessons.length, 101);
  assert.equal(new Set(bulgarianLessons.map(({ id }) => bulgarianLessonUrl(id))).size, 101);
  assert.deepEqual(bulgarianSections.map(({ id }) => bulgarianLessons.find((lesson) => lesson.section === id)?.page), [6, 28, 58, 64, 74, 88]);
  assert.deepEqual(bulgarianLessons.flatMap(({ page, pageLabel }) => pageLabel.split("–").length === 2 ? [page, page + 1] : [page]),
    Array.from({ length: 112 }, (_, index) => index + 6).filter((page) => page !== 87));
});

test("each Bulgarian lesson has an explanation, a worked example and six playable questions", () => {
  const kinds = new Set<string>();
  for (const lesson of bulgarianLessons) {
    for (let attempt = 0; attempt < 8; attempt++) {
      const { guide, example, questions } = bulgarianMaterial(lesson, attempt);
      assert.ok(guide.length);
      assert.equal(questions.length, 6);
      assert.notDeepEqual(questions.map((question) => [question.prompt, question.display, question.answer]),
        bulgarianMaterial(lesson, attempt + 1).questions.map((question) => [question.prompt, question.display, question.answer]));
      for (const question of [...questions, example]) {
        kinds.add(question.kind);
        assert.ok(question.prompt && question.hint && question.explanation, lesson.title);
        if (question.kind === "choice") {
          assert.equal(new Set(question.options).size, question.options.length, lesson.title);
          assert.ok(question.options.includes(question.answer), lesson.title);
        } else if (question.kind === "sequence") {
          assert.notDeepEqual(question.options, question.answer, lesson.title);
          assert.equal(new Set(question.options).size, question.options.length, lesson.title);
          assert.deepEqual(new Set(question.options), new Set(question.answer), lesson.title);
        } else if (question.kind === "cards") {
          assert.equal(new Set(question.options).size, 3, lesson.title);
          assert.ok(question.options.includes(question.answer), lesson.title);
          assert.match(question.answer, /^\p{Script=Cyrillic}+(?: \p{Script=Cyrillic}+)*$/u, lesson.title);
        } else if (question.kind === "classify") {
          assert.equal(new Set(question.options).size, question.options.length, lesson.title);
          assert.deepEqual(new Set(Object.keys(question.answer)), new Set(question.options), lesson.title);
          assert.deepEqual(new Set(Object.values(question.answer)), new Set(question.categories.map((category) => category.id)), lesson.title);
        }
      }
    }
  }
  assert.deepEqual(kinds, new Set(["choice", "cards", "sequence", "classify"]));
});

test("the parts-of-speech review and the sounds lesson start on a sorting board", () => {
  for (const [page, expected] of [[56, 3], [8, 2]] as const) {
    const lesson = bulgarianLessons.find((item) => item.page === page)!;
    const [question] = bulgarianMaterial(lesson).questions;
    assert.equal(question.kind, "classify");
    assert.equal(question.categories.length, expected);
    assert.equal(question.options.length, 6);
  }
});

test("all textbook writing lessons have a draft prompt, model and self-check", () => {
  assert.equal(bulgarianLessons.filter((lesson) => lesson.section === "tekstove").length, 30);
  for (const lesson of bulgarianLessons) {
    const draft = draftFor(lesson);
    if (lesson.section === "tekstove") {
      assert.ok(draft?.prompt && draft.example && draft.checks.length > 1, lesson.title);
    } else {
      assert.equal(draft, undefined);
    }
  }
});

test("the textbook communication sequence practices written roles, oral roles and directness", () => {
  for (const [page, topic, prompt] of [
    [88, "писмено общуване", "Как общуват участниците?"],
    [90, "устно общуване", "Кой говори и кой слуша в този момент?"],
    [92, "пряко", "Пряко или непряко е общуването?"],
  ] as const) {
    for (const lesson of bulgarianLessons.filter((item) => item.page === page || item.page === page + 1)) {
      const material = bulgarianMaterial(lesson);
      assert.ok(material.guide.some((guide) => guide.includes(topic)), lesson.title);
      assert.ok(material.questions.every((question) => question.prompt === prompt), lesson.title);
    }
  }
  const retelling = bulgarianLessons.find(({ page }) => page === 115)!;
  const questions = bulgarianMaterial(retelling).questions;
  assert.ok(questions.some(({ kind }) => kind === "sequence"));
  assert.ok(questions.some(({ prompt }) => prompt === "Кое изречение предава вярно случката?"));
});

test("the sounds and letters assessment reaches spelling topics on replay", () => {
  const lesson = bulgarianLessons.find(({ page }) => page === 83)!;
  const opening = bulgarianMaterial(lesson).questions;
  const replay = bulgarianMaterial(lesson, 1).questions;
  assert.ok(opening.some(({ prompt }) => prompt.includes("пренасяне")));
  assert.ok(replay.some(({ hint }) => hint.includes("пишем отделно")));
  assert.ok(replay.some(({ prompt }) => prompt.includes("правилно написаната дума за подсказката")));
});
