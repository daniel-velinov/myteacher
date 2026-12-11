import type { EnglishAnswer } from "@/english/starters";

export type EnglishSession = {
  index: number;
  answers: Partial<Record<number, EnglishAnswer>>;
  unlocked: number[];
  reaction: "correct" | "retry" | null;
  attempts: number;
};

export const emptyEnglishSession: EnglishSession = { index: 0, answers: {}, unlocked: [], reaction: null, attempts: 0 };

export function englishSessionId(id: string): `english:${string}` {
  return `english:${id}`;
}
