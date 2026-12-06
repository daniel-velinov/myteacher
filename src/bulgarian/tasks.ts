import type { Question } from "../learning/questions.ts";

export type Pack = { guide: string; make: (variant: number) => Question; size: number };
export type ChoiceRow = readonly [display: string, answer: string, wrong1: string, wrong2: string, explanation?: string];

function choicePack(guide: string, prompt: string, rows: readonly ChoiceRow[], kind: "choice" | "cards"): Pack {
  return {
    guide, size: rows.length,
    make(variant) {
      const [display, answer, first, second, explanation] = rows[variant % rows.length];
      const options = [answer, first, second];
      const offset = Math.floor(variant / rows.length + variant) % options.length;
      return {
        kind, display, prompt, answer, hint: guide,
        options: [...options.slice(offset), ...options.slice(0, offset)],
        explanation: explanation ?? `Подходящият отговор е „${answer}“.`,
      };
    },
  };
}

export function choices(guide: string, prompt: string, rows: readonly ChoiceRow[]): Pack {
  return choicePack(guide, prompt, rows, "choice");
}

export function answerCards(guide: string, prompt: string, rows: readonly ChoiceRow[]): Pack {
  return choicePack(guide, prompt, rows, "cards");
}

export function sequence(guide: string, prompt: string, rows: readonly (readonly string[])[]): Pack {
  return {
    guide, size: rows.length,
    make(variant) {
      const answer = [...rows[variant % rows.length]];
      const options = [answer[2], answer[0], ...answer.slice(3), answer[1]];
      return { kind: "sequence", prompt, answer, options, hint: guide, explanation: answer.join(" ") };
    },
  };
}
