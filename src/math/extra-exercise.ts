export type AnswerField = { label: string; answer: string; options?: readonly string[] };
export type ExtraExercise = { task: string; prompt: string; fields: readonly AnswerField[]; solution: readonly string[] };
export type ExtraPage = { page: number; exercises: readonly ExtraExercise[] };

const [less, equal, greater] = ["<", "=", ">"];

export function sumOrDifference(expression: string): number {
  const enclosed = expression.replace(/\(([^()]+)\)/g, (_, inside: string) => String(sumOrDifference(inside)));
  if (enclosed !== expression) return sumOrDifference(enclosed);
  const terms = expression.match(/^\d+(?:[+−]\d+)*$/u)?.[0].match(/[+−]?\d+/gu);
  if (!terms) throw new Error(`Invalid workbook expression: ${expression}`);
  return terms.reduce((value, term) => value + Number(term.replace("−", "-")), 0);
}

function display(expression: string) {
  return expression.replace(/[+−]/gu, " $& ");
}

function explain(expression: string): string {
  const simple = expression.match(/^(\d+)([+−])(\d+)$/u);
  if (simple) {
    const [, left, operation, right] = simple;
    const a = Number(left);
    const b = Number(right);
    const units = b % 10;
    const crossesTen = operation === "+" ? a % 10 + units >= 10 : a % 10 < units;
    if (crossesTen) {
      const step = b >= 10 ? b - units : operation === "+" ? 10 - a % 10 : a % 10;
      if (step > 0) {
        const first = sumOrDifference(`${a}${operation}${step}`);
        return `${display(expression)} = ${a} ${operation} ${step} ${operation} ${b - step} = ${first} ${operation} ${b - step} = ${sumOrDifference(expression)}`;
      }
    }
  }

  const steps = [expression];
  while (steps.at(-1)!.includes("(")) {
    steps.push(steps.at(-1)!.replace(/\(([^()]+)\)/g, (_, inside: string) => String(sumOrDifference(inside))));
  }
  let remaining = steps.at(-1)!;
  while ((remaining.match(/[+−]/gu)?.length ?? 0) > 1) {
    remaining = remaining.replace(/^\d+[+−]\d+/u, (first) => String(sumOrDifference(first)));
    steps.push(remaining);
  }
  return `${steps.map(display).join(" = ")} = ${sumOrDifference(expression)}`;
}

export function calculate(task: string, expressions: string): ExtraExercise {
  const list = expressions.split(" ");
  return {
    task, prompt: "Пресметни и запиши резултатите.",
    fields: list.map((expression) => ({ label: `${display(expression)} =`, answer: String(sumOrDifference(expression)) })),
    solution: list.map(explain),
  };
}

export function compare(task: string, pairs: string): ExtraExercise {
  const comparisons = pairs.split(" ").map((pair) => pair.split(":")).map(([left, right]) => {
    const a = sumOrDifference(left);
    const b = sumOrDifference(right);
    return { left, right, a, b, answer: a === b ? equal : a < b ? less : greater };
  });
  return {
    task, prompt: "Постави знак за сравнение.",
    fields: comparisons.map(({ left, right, answer }) => ({ label: `${display(left)} □ ${display(right)}`, answer, options: [less, equal, greater] })),
    solution: comparisons.map(({ left, right, a, b, answer }) => `${display(left)} ${answer} ${display(right)}${left === String(a) && right === String(b) ? "" : ` → ${a} ${answer} ${b}`}`),
  };
}

export function fill(task: string, prompt: string, fields: readonly (readonly [string, string | number])[], ...solution: string[]): ExtraExercise {
  return { task, prompt, fields: fields.map(([label, answer]) => ({label, answer: String(answer)})), solution };
}

export function choose(task: string, prompt: string, answer: string, options: readonly string[], ...solution: string[]): ExtraExercise {
  return { task, prompt, fields: [{ label: "Избери отговор", answer, options }], solution };
}

export function write(task: string, prompt: string, ...solution: string[]): ExtraExercise {
  return { task, prompt, fields: [], solution };
}

export function matchesWorkbookAnswer(input: string, answer: string): boolean {
  function normalize(value: string) {
    return value.normalize("NFKC").trim().toLocaleLowerCase("bg").replace(/[–−]/gu, "-")
      .replace(/\s*([+=<>-])\s*/gu, "$1").replace(/[,;\s]+/gu, " ");
  }
  return normalize(input) === normalize(answer);
}
