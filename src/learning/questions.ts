export type Shape = "triangle" | "square" | "rectangle" | "circle" | "segment";

export type Visual =
  | { kind: "shape"; shape: Shape }
  | { kind: "groups"; groups: number; size: number }
  | { kind: "clock"; hour: number; minute: number }
  | { kind: "grid"; width: number; height: number };

export type LessonArt = "object" | "quality" | "action" | "letters" | "story" | "numbers";
export type Category = { id: string; label: string; art?: LessonArt };

type Prompt = { prompt: string; display?: string; hint: string; explanation: string; visual?: Visual };
export type Question = Prompt & (
  | { kind: "number"; answer: number; options: number[] }
  | { kind: "choice"; answer: string; options: string[] }
  | { kind: "place"; answer: [number, number] }
  | { kind: "sort"; answer: number[]; options: number[] }
  | { kind: "sequence"; answer: string[]; options: string[] }
  | { kind: "cards"; answer: string; options: string[] }
  | { kind: "classify"; answer: Record<string, string>; options: string[]; categories: Category[] }
);

export type MathQuestion = Exclude<Question, { kind: "sequence" | "cards" | "classify" }>;
