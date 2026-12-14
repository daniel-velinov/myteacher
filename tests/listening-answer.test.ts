import assert from "node:assert/strict";
import test from "node:test";
import { restoreListeningChoice } from "../src/english/listening-answer.ts";

test("listening choices keep the saved tile or restore a matching written draft", () => {
  const options = [{ label: "Grace" }, { label: "Alice" }, { label: "Jill" }];
  assert.equal(restoreListeningChoice(options, "Jill", "grace"), 2);
  assert.equal(restoreListeningChoice(options, undefined, "  gRaCe "), 0);
  assert.equal(restoreListeningChoice(options, undefined, "Grase"), null);
  assert.equal(restoreListeningChoice(options, undefined, "   "), null);
  assert.equal(restoreListeningChoice(options, "Hugo", ""), null);
});

test("saved listening drafts keep number words, short names and picture descriptions", () => {
  assert.equal(restoreListeningChoice([{ label: "12" }, { label: "20" }], undefined, "TWELVE"), 0);
  assert.equal(restoreListeningChoice([{ label: "Mrs Hall" }], undefined, " Mrs.  Hall "), 0);
  assert.equal(restoreListeningChoice([{ label: "Robot School" }], undefined, "robot"), 0);
  const pictures = [
    { label: "A", picture: { src: "/fruit.webp", alt: "An apple" } },
    { label: "B", picture: { src: "/books.webp", alt: "Books and pens" } },
  ];
  assert.equal(restoreListeningChoice(pictures, undefined, "b"), 1);
  assert.equal(restoreListeningChoice(pictures, undefined, "BOOKS and  pens"), 1);
  assert.equal(restoreListeningChoice(pictures, undefined, "books"), null);
});
