import type { MidtermOption } from "./midterm.ts";

const numberWords = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty",
];

function normalize(answer: string) {
  return answer.trim().toLowerCase().replace(/\s+/gu, " ").replace(/^mrs\./u, "mrs");
}

function matchesWrittenAnswer(attempt: string, answer: MidtermOption) {
  const typed = normalize(attempt);
  const expected = normalize(answer.label);
  if (!typed) return false;
  if (typed === expected) return true;
  if (answer.picture?.alt) return typed === normalize(answer.picture.alt);
  if (/^\d+$/u.test(expected)) return typed === numberWords[Number(expected)];
  if (expected.startsWith("mrs ")) return typed === expected.slice(4);
  if (expected.endsWith(" school")) return typed === expected.slice(0, -7);
  return false;
}

export function restoreListeningChoice(options: MidtermOption[], savedLabel: string | undefined, writtenAnswer: string) {
  const index = savedLabel === undefined
    ? options.findIndex((option) => matchesWrittenAnswer(writtenAnswer, option))
    : options.findIndex(({ label }) => label === savedLabel);
  return index < 0 ? null : index;
}
