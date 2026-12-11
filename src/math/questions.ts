import type { Lesson, Skill } from "./catalog.ts";

import type { MathQuestion as Question, Shape } from "../learning/questions.ts";

type Practice = { guide: string; make: (variant: number) => Question };
type Operation = "+" | "−" | "×" | ":";

function number(answer: number, prompt: string, hint: string, explanation: string, display?: string, distractors: number[] = [], ceiling = Math.max(100, answer)): Question {
  const gap = answer >= 10 && answer % 10 === 0 ? 10 : answer >= 20 ? 6 : answer >= 10 ? 3 : 2;
  const options = [answer];
  for (const candidate of [...distractors, ...[-1, 2, 1, -2, 3, -3].map((offset) => answer + offset * gap)]) {
    if (Number.isInteger(candidate) && candidate >= 0 && candidate <= ceiling &&
        options.every((option) => Math.abs(option - candidate) >= gap)) {
      options.push(candidate);
      if (options.length === 3) break;
    }
  }
  const validOptions = options.length === 3 ? options : [answer, ...[-1, 1, -2, 2].map((offset) => answer + offset * gap)
    .filter((candidate) => candidate >= 0 && candidate <= ceiling).slice(0, 2)];
  return { kind: "number", answer, options: validOptions, prompt, hint, explanation, ...(display === undefined ? {} : { display }) };
}

function choice(answer: string, options: string[], prompt: string, hint: string, explanation: string, variant: number, display?: string): Extract<Question, { kind: "choice" }> {
  const offset = variant % options.length;
  return { kind: "choice", answer, options: [...options.slice(offset), ...options.slice(0, offset)], prompt, hint, explanation, ...(display === undefined ? {} : { display }) };
}

function result(a: number, op: Operation, b: number) {
  switch (op) {
    case "+": return a + b;
    case "−": return a - b;
    case "×": return a * b;
    case ":": return a / b;
  }
}

function operationDistractors(a: number, op: Operation, b: number, answer: number) {
  switch (op) {
    case "+": return [a + b % 10, Math.abs(a - b)];
    case "−": return [a - b % 10, a + b];
    case "×": return [answer - Math.max(a, b), answer + Math.max(a, b)];
    case ":": return [b, a - b];
  }
}

function calc(a: number, op: Operation, b: number, hint: string, steps?: string, ceiling?: number): Question {
  const expression = `${a} ${op} ${b}`;
  const answer = result(a, op, b);
  return number(answer, "Пресметни.", hint, steps ?? `${expression} = ${answer}`, `${expression} = ?`, operationDistractors(a, op, b, answer), ceiling);
}

function expression(text: string, answer: number, hint: string, steps: string): Question {
  return number(answer, "Пресметни.", hint, `${text} = ${steps}`, `${text} = ?`);
}

const tensHint = "Сметни с броя на десетиците.";
const unitsHint = "Започни от единиците.";
const noCarryHint = "Сметни отделно десетиците и единиците.";
const groupsHint = "Преброй групите и виж колко има във всяка.";
const perimeterHint = "За обиколката събери дължините на всички страни.";

function additive(n: number, a: number, b: number, hint: string, ceiling?: number): Question {
  const total = a + b;
  const mode = n % 3;
  if (mode === 0) return calc(a, "+", b, hint, undefined, ceiling);
  return calc(total, "−", mode === 1 ? b : a, hint, undefined, ceiling);
}

function tenBridge(n: number, exact: boolean): Question {
  const t = 2 + n % 6;
  const u = 2 + n % 7;
  const base = 10 * t + u;
  const gap = 10 - u;
  const rest = 1 + n % (u - 1);
  const a = gap + rest;
  const bridge = `Стигни първо до ${(t + 1) * 10}.`;
  if (exact) return n % 2 === 0 ? calc(base, "+", gap, `Допълни ${u} единици до 10.`)
    : calc(base + gap, "−", gap, "Размени една десетица за 10 единици.");
  if (n % 2 === 0) {
    return calc(base, "+", a, bridge, `${base} + ${gap} = ${base + gap}. После прибави още ${rest} и получаваш ${base + a}.`);
  }
  return calc(base + a, "−", a, bridge, `${base + a} − ${rest} = ${base + gap}. После извади още ${gap} и получаваш ${base}.`);
}

const digitNames = ["нула", "едно", "две", "три", "четири", "пет", "шест", "седем", "осем", "девет"];
const tensNames = ["", "десет", "двадесет", "тридесет", "четиридесет", "петдесет", "шестдесет", "седемдесет", "осемдесет", "деветдесет"];
const shapes: Shape[] = ["triangle", "square", "rectangle", "circle", "segment"];
const shapeNames = { triangle: "Триъгълник", square: "Квадрат", rectangle: "Правоъгълник", circle: "Кръг", segment: "Отсечка" };

function shapeTask(n: number): Question {
  const shape = shapes[n % shapes.length];
  const answer = shapeNames[shape];
  const hints = {
    triangle: "Преброй страните. Търси фигура с три страни.",
    square: "Фигурата има четири еднакво дълги страни.",
    rectangle: "На чертежа две срещуположни страни са по-дълги от другите две.",
    circle: "Фигурата е кръгла и няма върхове.",
    segment: "Фигурата е права линия между две крайни точки.",
  };
  return {
    ...choice(answer, Object.values(shapeNames), "Коя фигура виждаш?", hints[shape], `Това е ${answer.toLocaleLowerCase("bg")}.`, n),
    visual: { kind: "shape", shape },
  };
}

function word(prompt: string, a: number, op: Operation, b: number, hint: string, unit: string, ceiling?: number): Question {
  const answer = result(a, op, b);
  return number(answer, prompt, hint, `${a} ${op} ${b} = ${answer} ${unit}`.trimEnd(), undefined, operationDistractors(a, op, b, answer), ceiling);
}

type TwoStepStory = {
  prompt: (a: number, b: number, c: number) => string;
  hint: string;
  unit: string;
};

const remainingStories: TwoStepStory[] = [
  {
    prompt: (a, b, c) => `Ива имала ${a} евроцента. Купила гума за ${b} евроцента и острилка за ${c} евроцента. Колко евроцента са ѝ останали?`,
    hint: "Намери първо общата цена на гумата и острилката.",
    unit: "евроцента",
  },
  {
    prompt: (a, b, c) => `В читалището подготвили ${a} покани. Раздали ${b} на ученици и ${c} на родители. Колко покани са останали?`,
    hint: "Намери първо колко покани са раздали общо.",
    unit: "покани",
  },
  {
    prompt: (a, b, c) => `Петър имал ${a} евроцента. На училищния базар дал ${b} евроцента за картичка и ${c} евроцента за книгоразделител. Колко евроцента са му останали?`,
    hint: "Намери първо колко е платил за двете покупки.",
    unit: "евроцента",
  },
  {
    prompt: (a, b, c) => `В библиотеката пристигнали ${a} нови книги. Сложили ${b} на първия рафт и ${c} на втория. Колко книги още не са подредени?`,
    hint: "Намери първо общия брой книги на двата рафта.",
    unit: "книги",
  },
  {
    prompt: (a, b, c) => `Децата набрали ${a} ябълки. Сложили ${b} в една кошница и ${c} в друга. Колко ябълки са останали извън кошниците?`,
    hint: "Намери първо колко ябълки има в двете кошници.",
    unit: "ябълки",
  },
];

const comparisonStories: TwoStepStory[] = [
  {
    prompt: (a, b, c) => `Лора направила ${a} картички. Ники направил с ${b} по-малко от Лора, а Ема — с ${c} повече от Ники. Колко картички е направила Ема?`,
    hint: "Намери първо колко картички е направил Ники.",
    unit: "картички",
  },
  {
    prompt: (a, b, c) => `В градината цъфнали ${a} жълти лалета. Белите са с ${b} по-малко от жълтите, а червените — с ${c} повече от белите. Колко са червените лалета?`,
    hint: "Намери първо броя на белите лалета.",
    unit: "лалета",
  },
  {
    prompt: (a, b, c) => `В първата кутия има ${a} молива. Във втората има с ${b} по-малко, отколкото в първата, а в третата — с ${c} повече, отколкото във втората. Колко молива има в третата кутия?`,
    hint: "Намери първо колко молива има във втората кутия.",
    unit: "молива",
  },
  {
    prompt: (a, b, c) => `В понеделник Мила прочела ${a} страници. Във вторник прочела с ${b} по-малко, отколкото в понеделник, а в сряда — с ${c} повече, отколкото във вторник. Колко страници е прочела в сряда?`,
    hint: "Намери първо колко страници е прочела във вторник.",
    unit: "страници",
  },
  {
    prompt: (a, b, c) => `За училищната изложба първият клас подготвил ${a} рисунки. Вторият клас подготвил с ${b} по-малко от първия, а третият — с ${c} повече от втория. Колко рисунки е подготвил третият клас?`,
    hint: "Намери първо броя на рисунките на втория клас.",
    unit: "рисунки",
  },
];

function twoStepWord(n: number): Question {
  const storyIndex = Math.floor(n / 2);
  if (n % 2 === 0) {
    const story = remainingStories[storyIndex % remainingStories.length];
    const a = 60 + 10 * (Math.floor(n / 10) % 4);
    const b = 10 + 10 * (storyIndex % 3);
    const c = 10 + 10 * (Math.floor(storyIndex / 3) % 2);
    const total = b + c;
    return number(a - total, story.prompt(a, b, c), story.hint,
      `${b} + ${c} = ${total}. След това ${a} − ${total} = ${a - total} ${story.unit}.`);
  }
  const story = comparisonStories[storyIndex % comparisonStories.length];
  const a = 23 + 10 * (Math.floor(n / 10) % 4) + storyIndex % 4;
  const b = 10 + storyIndex % 3;
  const c = 12 + Math.floor(storyIndex / 2) % 2;
  const smaller = a - b;
  return number(smaller + c, story.prompt(a, b, c), story.hint,
    `${a} − ${b} = ${smaller}. След това ${smaller} + ${c} = ${smaller + c} ${story.unit}.`);
}

const timesGuide = "„Пъти повече“ означава да умножим, а „пъти по-малко“ — да разделим.";

function timesTask(n: number, factor: number) {
  const count = 2 + Math.floor(n / 2) % 8;
  return n % 2 === 0
    ? word(`Мила има ${count} картички, а Дара има ${factor} пъти повече. Колко картички има Дара?`, count, "×", factor, "За „пъти повече“ умножи.", "картички")
    : word(`Дара има ${count * factor} картички, а Мила има ${factor} пъти по-малко. Колко картички има Мила?`, count * factor, ":", factor, "За „пъти по-малко“ раздели.", "картички");
}

function groupsTask(n: number, showProduct: boolean, fixedSize?: number): Question {
  const groups = 2 + n % 4;
  const size = fixedSize ?? (2 + Math.floor(n / 4) % 4);
  const repeated = Array.from({ length: groups }, () => size).join(" + ");
  const explanation = showProduct ? `${groups} × ${size} = ${groups * size}` : `${repeated} = ${groups * size}`;
  return {
    ...number(groups * size, "Колко са точките общо?", groupsHint, explanation, `${groups} групи по ${size}`),
    visual: { kind: "groups", groups, size },
  };
}

function repeatedSumTask(n: number, fixedSize?: number): Question {
  const groups = 2 + n % 4;
  const size = fixedSize ?? (2 + Math.floor(n / 4) % 4);
  const sum = (count: number, value: number) => Array(count).fill(value).join(" + ");
  const answer = sum(groups, size);
  return {
    ...choice(answer, [answer, sum(groups + 1, size), sum(groups, size + 1)], "Кой сбор показва точките във всички групи?",
      "Всяка група дава по едно събираемо.", `${answer} = ${groups * size}`, n),
    visual: { kind: "groups", groups, size },
  };
}

function tablePractice(op: "mul" | "div", factor: number): Practice {
  const multiply = op === "mul";
  const guide = multiply
    ? `За таблицата на ${factor} броим през ${factor}. Можеш да си представиш равни групи.`
    : `При деление с ${factor} търсим кое число, умножено по ${factor}, дава делимото.`;
  return {
    guide,
    make(n) {
      const row = 1 + n % 10;
      if (!multiply) return calc(factor * row, ":", factor, `Колко пъти по ${factor} са ${factor * row}?`, `${row} × ${factor} = ${row * factor}, затова ${row * factor} : ${factor} = ${row}.`);
      return calc(row, "×", factor, `Преброй ${row} групи по ${factor}.`);
    },
  };
}

const practice: Record<Exclude<Skill, `${"mul" | "div" | "times"}-${number}`>, Practice> = {
  count: {
    guide: "При броене напред прибавяме едно. При броене назад изваждаме едно.",
    make(n) {
      const step = n % 2 === 0 ? 1 : -1;
      const start = step === 1 ? Math.floor(n / 2) % 19 : 2 + Math.floor(n / 2) % 19;
      return number(start + 2 * step, "Кое число липсва?", step === 1 ? "Брой по едно напред." : "Брой по едно назад.", `Редицата е ${start}, ${start + step}, ${start + 2 * step}.`, `${start}, ${start + step}, ?`, [], 20);
    },
  },
  small: {
    guide: "Когато събираме добавяме, а когато изваждаме отнемаме. Ако е по-лесно, сметни първо до 10.",
    make: (n) => additive(n, 3 + n % 8, 2 + (n * 3) % 8, "Започни от по-голямото число при събиране. При изваждане преброй назад.", 20),
  },
  tens: {
    guide: "Десет единици правят една десетица. Събираме и изваждаме десетици така, както броим отделни предмети.",
    make: (n) => additive(n, 10 * (1 + n % 5), 10 * (1 + Math.floor(n / 3) % 5), tensHint),
  },
  "word-small": {
    guide: "Прочети какво се случва. Ако предметите стават повече, събери. Ако част от тях се махат, извади.",
    make(n) {
      const a = 7 + n % 6;
      const b = 2 + n % 7;
      return n % 2 === 0
        ? word(`На чина има ${a} стикера. Яна слага още ${b}. Колко са сега?`, a, "+", b, "Прибави новите стикери към първите.", "стикера", 20)
        : word(`Калоян има ${a} стикера и подарява ${b}. Колко му остават?`, a, "−", b, "Махни подарените стикери от общия брой.", "стикера", 20);
    },
  },
  shapes: { guide: "Разпознавай фигурите по страните и върховете. Отсечката има две крайни точки.", make: shapeTask },
  measures: {
    guide: "Мерим маса в килограми, дължина в сантиметри и време в часове. Плащаме с евро и евроцентове.",
    make(n) {
      const examples = [
        ["Коя единица подхожда за масата на раница?", "кг"], ["Коя единица подхожда за дължината на молив?", "см"],
        ["Коя единица подхожда за продължителността на една разходка?", "час"],
        ["На етикета на книга пише 8 €. В каква единица е цената?", "евро"],
        ["На етикета на копче пише 20 е.ц. В каква единица е цената?", "евроцента"],
      ];
      const [prompt, answer] = examples[n % examples.length];
      return choice(answer, ["кг", "см", "час", "евро", "евроцента"], prompt, "Помисли дали мериш маса, дължина, време или цена.", `Подходящата единица е „${answer}“.`, n);
    },
  },
  place: {
    guide: "Цифрата отляво в двуцифрено число показва десетиците, а тази отдясно показва единиците. Десет десетици образуват една стотица.",
    make(n) {
      if (n % 5 === 0) return number(100, "Кое число има 10 десетици?", "Всяка десетица има 10 единици.", "10 десетици образуват една стотица: 100.");
      const tens = 2 + n % 8;
      const units = (n * 3 + 2) % 10;
      const value = tens * 10 + units;
      return { kind: "place", answer: [tens, units], prompt: `Построй числото ${value}.`, hint: "Виж първо цифрата на десетиците, после тази на единиците.", explanation: `${tens} дес. + ${units} ед. = ${tens * 10} + ${units} = ${value}` };
    },
  },
  read: {
    guide: "При числа от 21 до 99 първо назоваваме десетиците, после единиците. След 99 идва сто.",
    make(n) {
      if (n % 7 === 0) return number(100, "Напиши с цифри „сто“.", "Десет десетици образуват една стотица.", "Сто се записва 100.");
      const a = 2 + n % 8;
      const b = (n * 3) % 10;
      const name = b === 0 ? tensNames[a] : `${tensNames[a]} и ${digitNames[b]}`;
      return number(10 * a + b, `Напиши с цифри „${name}“.`, "Коя част показва десетиците?", `${name} = ${10 * a + b}`);
    },
  },
  sort: {
    guide: "При подреждане от най-малко към най-голямо всеки следващ избор трябва да е по-голям от предишния.",
    make(n) {
      const start = 21 + n % 51;
      const answer = [start, start + 3, start + 10, start + 16];
      return {
        kind: "sort", answer, options: [answer[2], answer[0], answer[3], answer[1]],
        prompt: "Подреди числата от най-малко към най-голямо.",
        hint: "Потърси най-малкото число от останалите и го сложи след последното избрано.",
        explanation: answer.join(" < "),
      };
    },
  },
  compare: {
    guide: "Сравни първо десетиците. Ако са равни, сравни единиците. Ако и те съвпадат, числата са равни.",
    make(n) {
      const a = 21 + n % 70;
      const b = n % 3 === 0 ? a : n % 3 === 1 ? a + 8 : a - 7;
      const answer = a === b ? "=" : a > b ? ">" : "<";
      return choice(answer, ["<", "=", ">"], "Постави правилния знак.", "Широката страна на знака сочи към по-голямото число.", `${a} ${answer} ${b}`, n, `${a} □ ${b}`);
    },
  },
  dm: {
    guide: "Един дециметър е дълъг колкото десет сантиметра.",
    make(n) {
      const a = 1 + n % 9;
      return number(10 * a, `Колко сантиметра са ${a} дм?`, "Във всеки дециметър има 10 см.", `${a} дм = ${10 * a} см`);
    },
  },
  meter: {
    guide: "Един метър е 10 дециметра или 100 сантиметра.",
    make(n) {
      const unit = n % 2 === 0 ? "дм" : "см";
      const rate = unit === "дм" ? 10 : 100;
      const a = unit === "дм" ? 1 + n % 7 : 1;
      return number(a * rate, `Колко ${unit} са ${a} м?`, `1 м = ${rate} ${unit}.`, `${a} м = ${a * rate} ${unit}`);
    },
  },
  length: {
    guide: "Преди да сравняваш или събираш дължини, запиши ги в една и съща мерна единица.",
    make(n) {
      const a = 1 + n % 8;
      const b = (n * 3) % 9 + 1;
      return n % 2 === 0
        ? number(a * 10 + b, `Колко сантиметра са ${a} дм и ${b} см?`, "В 1 дм има 10 см.", `${a * 10} см + ${b} см = ${a * 10 + b} см`)
        : number(a * 10 + b, `Колко дециметра са ${a} м и ${b} дм?`, "В 1 м има 10 дм.", `${a * 10} дм + ${b} дм = ${a * 10 + b} дм`);
    },
  },
  "commute-add": {
    guide: "Когато разменим местата на двете събираеми, сборът остава същият.",
    make(n) {
      const a = 10 * (1 + n % 5);
      const b = 2 + n % 8;
      return number(a, "Кое събираемо липсва?", "Потърси кое число от левия сбор още го няма вдясно.", `${a} + ${b} = ${b} + ${a}`, `${a} + ${b} = ${b} + ?`);
    },
  },
  "three-tens": {
    guide: "Сметни отляво надясно, ако има само събиране и изваждане без скоби.",
    make(n) {
      const a = 10 * (2 + n % 4);
      const b = 10 * (1 + Math.floor(n / 3) % 3);
      const c = n % 2 === 0 ? 10 : 20;
      const add = n % 2 === 0;
      const answer = add ? a + b + c : a + b - c;
      return expression(`${a} + ${b} ${add ? "+" : "−"} ${c}`, answer, tensHint, `${a + b} ${add ? "+" : "−"} ${c} = ${answer}`);
    },
  },
  vertices: {
    guide: "Връх е мястото, където се срещат две страни. При фигурите, които разглеждаме, броят на върховете и страните е равен.",
    make(n) {
      const shape = shapes[n % 3];
      const answer = shape === "triangle" ? 3 : 4;
      const what = n % 2 === 0 ? "върха" : "страни";
      return { ...number(answer, `Колко ${what} има фигурата?`, "Започни от един ъгъл и обиколи фигурата.", `${shapeNames[shape]} · ${answer} ${what}`), visual: { kind: "shape", shape } };
    },
  },
  perimeter: {
    guide: "Обиколката е дължината на целия контур. Запиши всички страни в една и съща мерна единица и ги събери.",
    make(n) {
      const a = 4 + n % 7;
      const b = 2 + n % 5;
      const shape = shapes[n % 3];
      const sides = shape === "triangle" ? [a, a, b] : shape === "square" ? [a, a, a, a] : [a, b, a, b];
      const answer = sides.reduce((sum, side) => sum + side, 0);
      return { ...number(answer, `${shapeNames[shape]} със страни ${sides.join(", ")} см. Колко сантиметра е обиколката?`, perimeterHint, `${sides.join(" + ")} = ${answer} см`), visual: { kind: "shape", shape } };
    },
  },
  "group-add": {
    guide: "При събиране можем да групираме събираемите в скоби. Пресмятаме първо сбора в скобите.",
    make(n) {
      const a = 10 + n % 8;
      const b = 2 + n % 7;
      const c = 10 - b;
      return expression(`${a} + (${b} + ${c})`, a + 10, "Първо пресметни сбора в скобите.", `${a} + 10 = ${a + 10}`);
    },
  },
  expressions: {
    guide: "Числовият израз може да има няколко действия. При събиране и изваждане започни със скобите. После смятай отляво надясно.",
    make(n) {
      const a = 20 + n % 14;
      const b = 3 + n % 6;
      const c = 1 + n % 3;
      return expression(`${a} − (${b} + ${c})`, a - b - c, "Първо събери числата в скобите.", `${a} − ${b + c} = ${a - b - c}`);
    },
  },
  "tens-units": {
    guide: "Събери кръгла десетица с единици, за да получиш двуцифрено число. При изваждане можеш отново да го разделиш на десетици и единици.",
    make: (n) => additive(n, 10 * (2 + n % 7), 1 + (n * 5 + 2) % 9, noCarryHint),
  },
  "add-tens": {
    guide: "Когато прибавиш или извадиш цели десетици, цифрата на единиците остава същата.",
    make: (n) => additive(n, 21 + n % 36, 10 * (1 + n % 4), "Променят се само десетиците."),
  },
  "add-units": {
    guide: "При прибавяне или изваждане на единици без преминаване на десетицата се променя само цифрата на единиците.",
    make: (n) => additive(n, 10 * (2 + n % 7) + 1 + n % 4, 1 + (n * 3) % 5, noCarryHint),
  },
  "missing-add": {
    guide: "За да намериш неизвестно събираемо, извади известното събираемо от сбора.",
    make(n) {
      const a = 10 * (1 + n % 5);
      const b = 10 * (1 + (n + 2) % 4);
      return number(b, "Намери неизвестното събираемо.", "Извади известното събираемо от сбора.", `${a + b} − ${a} = ${b}`, n % 2 === 0 ? `? + ${a} = ${a + b}` : `${a} + ? = ${a + b}`);
    },
  },
  "no-carry": {
    guide: "При смятане без преминаване събирай или изваждай десетици с десетици и единици с единици.",
    make: (n) => additive(n, 10 * (2 + n % 4) + 1 + n % 4, 10 * (1 + n % 3) + 1 + (n * 3) % 5, noCarryHint),
  },
  "three-add": {
    guide: "В израз без скоби със събиране и изваждане пресмятаме отляво надясно.",
    make(n) {
      const a = 21 + 10 * (n % 4);
      const b = 2 + n % 6;
      const c = 20;
      const add = n % 2 === 0;
      return expression(`${a} + ${b} ${add ? "+" : "−"} ${c}`, a + b + (add ? c : -c), `Започни с ${a} + ${b}.`, `${a + b} ${add ? "+" : "−"} ${c} = ${a + b + (add ? c : -c)}`);
    },
  },
  word: {
    guide: "Открий какво е известно и какво се търси. „С колко повече“ пита за разликата между две числа.",
    make(n) {
      const a = 43 + n % 4;
      const b = 21 + n % 3;
      return n % 2 === 0
        ? word(`В училищния двор има ${a} лалета и ${b} нарциса. Колко са цветята общо?`, a, "+", b, "Думата „общо“ насочва към събиране.", "цветя")
        : word(`Ева преброи ${a} охлюва, а Дани преброи ${b}. С колко повече е преброила Ева?`, a, "−", b, "Търсим разликата между двата броя.", "охлюва");
    },
  },
  "word-two": {
    guide: "Раздели задачата на две стъпки. Запитай се кое число ти трябва, преди да можеш да отговориш.",
    make: twoStepWord,
  },
  "make-ten": { guide: "Допълни единиците до 10, за да стигнеш до следващата десетица. При изваждане можеш да извървиш същия път обратно.", make: (n) => tenBridge(n, true) },
  "cross-units": { guide: "Раздели малкото число на две части. С първата стигни до десетицата, а с втората продължи.", make: (n) => tenBridge(n, false) },
  "carry-add": {
    guide: "Ако единиците дават сбор 10 или повече, замени 10 от тях с още една десетица.",
    make(n) {
      const t = 2 + n % 4;
      const u = 4 + n % 6;
      const v = 10 - u + n % (u - 1);
      const a = t * 10 + u;
      const b = 10 + v;
      return calc(a, "+", b, unitsHint, `${u} + ${v} = ${u + v} единици. Това са 1 десетица и ${u + v - 10} единици. Сборът е ${a + b}.`);
    },
  },
  "carry-sub": {
    guide: "Ако единиците не стигат, размени една десетица за 10 единици и продължи с изваждането.",
    make(n) {
      const t = 4 + n % 5;
      const u = n % 5;
      const v = u + 1 + n % (9 - u);
      const a = t * 10 + u;
      const b = 10 * (1 + n % 3) + v;
      return calc(a, "−", b, "Размени една десетица за 10 единици.", `${a} има ${t - 1} дес. и ${10 + u} ед. След изваждането остават ${Math.floor((a - b) / 10)} дес. и ${(a - b) % 10} ед., тоест ${a - b}.`);
    },
  },
  "make-100": {
    guide: "За да допълниш число до 100, първо стигни до следващата десетица, после до 100.",
    make(n) {
      const a = 31 + n % 38;
      return number(100 - a, "Колко трябва да прибавиш, за да получиш 100?", "Намери разликата между 100 и даденото число.", `100 − ${a} = ${100 - a}, затова ${a} + ${100 - a} = 100.`, `${a} + ? = 100`);
    },
  },
  "from-100": {
    guide: "Извади десетиците, после единиците. Можеш да провериш, като събереш разликата и умалителя.",
    make(n) {
      const t = 2 + n % 7;
      const u = 2 + n % 8;
      return calc(100, "−", 10 * t + u, "Раздели умалителя на десетици и единици.", `100 − ${10 * t} = ${100 - 10 * t}, а ${100 - 10 * t} − ${u} = ${100 - 10 * t - u}.`);
    },
  },
  triangles: {
    guide: "Равностранният триъгълник има три равни страни, равнобедреният с различна основа има две равни, а разностранният има три различни.",
    make(n) {
      const a = 5 + n % 8;
      const mode = n % 3;
      const sides = [a, a + (mode === 2 ? 1 : 0), a + mode];
      const options = ["Равностранен", "Равнобедрен", "Разностранен"];
      return choice(options[mode], options, `Какъв е триъгълникът със страни ${sides.join(", ")} см? Избери най-точното название.`, "Преброй колко страни са равни.", `При дължини ${sides.join(", ")} см най-точното название е „${options[mode].toLocaleLowerCase("bg")}“.`, n);
    },
  },
  "missing-triangle": {
    guide: "За да намериш неизвестна страна, извади сбора на двете известни страни от обиколката.",
    make(n) {
      const a = 5 + n % 6;
      const b = a + 1;
      const c = a + 2 + n % 3;
      const p = a + b + c;
      return number(c, `Триъгълник има обиколка ${p} см. Две страни са ${a} см и ${b} см. Колко е третата?`, "Събери известните страни и извади сбора от обиколката.", `${p} − (${a} + ${b}) = ${p} − ${a + b} = ${c} см`);
    },
  },
  grid: {
    guide: "В квадратната мрежа броим страните на квадратчетата по контура на фигурата.",
    make(n) {
      const width = 3 + n % 5;
      const height = 2 + n % 3;
      const answer = 2 * (width + height);
      return { ...number(answer, "Колко единични отсечки има по очертания контур?", "Преброй отсечките по всяка от четирите страни.", `${width} + ${height} + ${width} + ${height} = ${answer}`), visual: { kind: "grid", width, height } };
    },
  },
  groups: { guide: "Равните групи съдържат еднакъв брой предмети. За общия брой можеш да броиш по групи.", make: (n) => groupsTask(n, false) },
  "groups-two": { guide: "Във всяка група има по две точки. Прибавяй по 2 за всяка група.", make: (n) => groupsTask(n, false, 2) },
  "repeat-add": { guide: "Когато събираш едно и също число няколко пъти, то показва размера на всяка група.", make: repeatedSumTask },
  "repeat-add-two": { guide: "Ако имаш групи по две, събери толкова двойки, колкото са групите.", make: (n) => repeatedSumTask(n, 2) },
  "repeat-to-product": {
    guide: "Сбор от равни събираеми записваме като произведение. Първият множител е броят на събираемите, а вторият е числото, което се повтаря.",
    make(n) {
      const groups = 2 + n % 4;
      const size = 2 + Math.floor(n / 4) % 4;
      const answer = `${groups} × ${size}`;
      const sum = Array(groups).fill(size).join(" + ");
      return choice(answer, [answer, `${groups + 1} × ${size}`, `${groups} × ${size + 1}`], "Запиши сбора като произведение.",
        "Преброй колко пъти се повтаря събираемото.", `${sum} = ${answer} = ${groups * size}`, n, sum);
    },
  },
  product: { guide: "Числата, които умножаваме, са множители. Резултатът се нарича произведение.", make: (n) => groupsTask(n, true) },
  "commute-mul": {
    guide: "Ако размениш местата на множителите, произведението остава същото.",
    make(n) {
      const a = 2 + n % 7;
      const b = 2 + (n + 3) % 7;
      return number(a, "Кой множител липсва?", "Размени местата на двата множителя.", `${a} × ${b} = ${b} × ${a}`, `${a} × ${b} = ${b} × ?`);
    },
  },
  day: {
    guide: "Едно денонощие има 24 часа. Часовете след обяд можем да записваме от 13 до 23 часа.",
    make(n) {
      const hour = 1 + n % 11;
      if (n % 3 === 0) return number(24, "Колко часа има едно денонощие?", "Денонощието включва и деня, и нощта.", "1 денонощие = 24 часа.");
      return { ...number(hour + 12, "Часовникът показва час след обяд или вечер. Как ще го запишеш по 24-часовия часовник?",
        "Прочети късата стрелка, после прибави 12.", `12 + ${hour} = ${hour + 12} ч.`, undefined, [hour]),
        visual: { kind: "clock", hour, minute: 0 } };
    },
  },
  minute: {
    guide: "Един час има 60 минути. Късата стрелка показва часа, а дългата — минутите. Между две съседни числа на циферблата има 5 минути.",
    make(n) {
      if (n % 4 === 0) return number(60, "Колко минути има в един час?", "Едно пълно завъртане на дългата стрелка е един час.", "1 ч = 60 мин.");
      const hour = 1 + n % 12;
      const minute = 1 + (n * 7) % 59;
      const label = (h: number, m: number) => `${h}:${String(m).padStart(2, "0")}`;
      const answer = label(hour, minute);
      return { ...choice(answer, [answer, label(hour % 12 + 1, minute), label(hour, (minute + 5) % 60)], "Колко е часът?",
        "За минутите брой по пет до последното число, което дългата стрелка е минала, после по едно.", `Часовникът показва ${hour} ч. и ${minute} мин.`, n),
        visual: { kind: "clock", hour, minute } };
    },
  },
  "group-mul": {
    guide: "Можем да групираме три множителя по различен начин. Избираме двойката, която е удобна за пресмятане.",
    make(n) {
      const a = 1 + n % 5;
      const product = a * 10;
      return n % 2 === 0 ? expression(`${a} × (2 × 5)`, product, "Умножи първо числата в скобите.", `${a} × 10 = ${product}`)
        : expression(`(${a} × 2) × 5`, product, "Умножи първо числата в скобите.", `${a * 2} × 5 = ${product}`);
    },
  },
  share: {
    guide: "При деление на равни групи всяка група получава еднакъв брой. Можеш да провериш с умножение.",
    make(n) {
      const factor = [2, 5, 10][n % 3];
      const other = 2 + Math.floor(n / 3) % 8;
      const [divisor, quotient] = n % 2 === 0 ? [factor, other] : [other, factor];
      const product = divisor * quotient;
      return number(quotient, `Разпредели ${product} жълъда поравно в ${divisor} купички. По колко се падат?`,
        "Провери с умножение.", `${product} : ${divisor} = ${quotient}, защото ${other} × ${factor} = ${product}.`);
    },
  },
  "missing-factor": {
    guide: "Раздели произведението на известния множител, за да намериш неизвестния множител.",
    make(n) {
      const a = [2, 5, 10][n % 3];
      const b = 2 + n % 8;
      return number(b, "Кой множител липсва?", "Използвай деление.", `${a * b} : ${a} = ${b}`, `${a} × ? = ${a * b}`);
    },
  },
  equilateral: {
    guide: "Трите страни на равностранния триъгълник са еднакви. Умножи дължината на една страна по 3.",
    make(n) {
      const a = 3 + n % 8;
      return { ...number(a * 3, `Равностранен триъгълник има страна ${a} см. Колко е обиколката?`, "Има три еднакви страни.", `3 × ${a} = ${a * 3} см`), visual: { kind: "shape", shape: "triangle" } };
    },
  },
  "missing-side": {
    guide: "За страна на квадрат раздели обиколката на 4. При правоъгълник извади двете известни равни страни от обиколката и раздели остатъка на 2.",
    make(n) {
      const a = 5 + n % 8;
      const b = 2 + n % 4;
      if (n % 2 === 0) return number(b, `Квадрат има обиколка ${4 * b} см. Колко сантиметра е една негова страна?`,
        "Квадратът има 4 равни страни.", `${4 * b} : 4 = ${b} см.`);
      const p = 2 * (a + b);
      return number(b, `Правоъгълник има обиколка ${p} см. Едната му страна е ${a} см. Колко е съседната ѝ страна?`,
        "Намери сбора на двете неизвестни равни страни.", `${p} − ${2 * a} = ${2 * b} см. След това ${2 * b} : 2 = ${b} см.`);
    },
  },
  "missing-leg": {
    guide: "След като извадиш основата от обиколката на равнобедрения триъгълник, остават две равни бедра.",
    make(n) {
      const leg = 4 + n % 7;
      const base = 2 + n % 2;
      const perimeter = 2 * leg + base;
      return number(leg, `Равнобедрен триъгълник има обиколка ${perimeter} см и основа ${base} см. Колко е дълго едното бедро?`,
        "Извади основата и раздели на две.", `${perimeter} − ${base} = ${2 * leg} см. После ${2 * leg} : 2 = ${leg} см.`);
    },
  },
  calendar: {
    guide: "Една седмица има 7 дни. Една година има 12 месеца. Месеците невинаги имат еднакъв брой дни.",
    make(n) {
      const months = ["януари", "февруари", "март", "април", "май", "юни", "юли", "август", "септември", "октомври", "ноември", "декември"];
      const variant = Math.floor(n / 3);
      if (n % 3 === 0) {
        const weeks = 1 + variant % 4;
        return number(7 * weeks, `Колко дни има в ${weeks} ${weeks === 1 ? "седмица" : "седмици"}?`, "Всяка седмица има 7 дни.", `${weeks} × 7 = ${7 * weeks} дни`);
      }
      const i = variant % months.length;
      if (n % 3 === 1 && i !== 1) {
        const days = [3, 5, 8, 10].includes(i) ? "30" : "31";
        return choice(days, ["28", "30", "31"], `Колко дни има месец ${months[i]}?`, "Представи си последното число в календара за този месец.",
          `Месец ${months[i]} има ${days} дни.`, n);
      }
      const answer = months[(i + 1) % 12];
      return choice(answer, [answer, months[(i + 11) % 12], months[(i + 2) % 12]], `Кой месец идва след ${months[i]}?`, "Представи си месеците в календара един след друг.", `След ${months[i]} е ${answer}.`, n);
    },
  },
  "zero-one-mul": {
    guide: "При умножение по 1 числото остава същото. При умножение по 0 произведението е 0.",
    make: (n) => calc(2 + n % 8, "×", n % 2, "Помисли колко получаваш, ако вземеш числото веднъж или нито веднъж."),
  },
  "zero-one-div": {
    guide: "Число, разделено на 1, остава същото. Ненулево число, разделено на себе си, дава 1. Нула, разделена на ненулево число, дава 0. На 0 не се дели.",
    make(n) {
      const a = 2 + n % 8;
      const mode = n % 4;
      if (mode === 3) return choice("Не може", ["Не може", "0", String(a)], `Какво можеш да кажеш за ${a} : 0?`,
        "Може ли умножение по 0 да даде ненулево число?", "На 0 не може да се дели.", n);
      return mode === 0 ? calc(a, ":", 1, "Всичко остава в една група.")
        : mode === 1 ? calc(a, ":", a, "Във всяка група има точно по едно.")
        : calc(0, ":", a, "Ако няма предмети, всяка група остава празна.");
    },
  },
  order: {
    guide: "Пресметни първо скобите, после умножението и делението, и накрая събирането и изваждането.",
    make(n) {
      const a = 3 + n % 6;
      const b = 2 + n % 5;
      const c = 2 + n % 4;
      return n % 2 === 0
        ? expression(`${a} + ${b} × ${c}`, a + b * c, "Умножи преди да събереш.", `${a} + ${b * c} = ${a + b * c}`)
        : expression(`(${a} + ${b}) × ${c}`, (a + b) * c, "Събери числата в скобите преди умножението.", `${a + b} × ${c} = ${(a + b) * c}`);
    },
  },
  "word-mul": {
    guide: "Ако всяка група съдържа еднакъв брой, умножи броя на групите по броя на предметите в една група.",
    make(n) {
      const a = 2 + n % 7;
      const b = 2 + (n * 3) % 7;
      return word(`Във всеки от ${a} плика има по ${b} картички. Колко картички има общо?`, a, "×", b, "Колко равни групи има?", "картички");
    },
  },
  "word-div": {
    guide: "Когато знаеш общия брой и размера на една група, раздели, за да намериш броя на групите.",
    make(n) {
      const a = 2 + n % 7;
      const b = 2 + (n * 2) % 7;
      return word(`Зоя реди ${a * b} фигурки в редове по ${b}. Колко реда ще получи?`, a * b, ":", b, "Колко пъти се побира размерът на реда в общия брой?", "реда");
    },
  },
  "word-times": { guide: timesGuide, make: (n) => timesTask(n, 2 + Math.floor(n / 2) % 8) },
  "word-final": {
    guide: "При задача с две действия запиши отделно какво намираш на всяка стъпка.",
    make(n) {
      const a = 3 + n % 6;
      const b = 4 + n % 5;
      const c = 2 + n % 6;
      return number(a * b - c, `В сладкарница има ${a} кутии с по ${b} бисквити. Продали ${c} бисквити. Колко са останали?`, "Пресметни първо колко бисквити е имало във всички кутии.", `${a} × ${b} = ${a * b}, а ${a * b} − ${c} = ${a * b - c} бисквити.`);
    },
  },
  challenge: {
    guide: "Понякога след групиране остават предмети. Провери колко се събират в пълните групи и извади от общия брой.",
    make(n) {
      const a = 3 + n % 6;
      const b = 3 + n % 5;
      const rest = 1 + n % (b - 1);
      const total = a * b + rest;
      return number(rest, `Имаш ${total} мъниста. Пълниш ${a} торбички с по ${b} мъниста. Колко остават?`, "Пресметни броя на мънистата в пълните торбички.", `${a} × ${b} = ${a * b}, а ${total} − ${a * b} = ${rest}.`);
    },
  },
  vocabulary: {
    guide: "При умножение използваме множители и произведение. При деление използваме делимо, делител и частно. Обиколката е сборът от дължините на страните.",
    make(n) {
      const terms = [
        ["Кое число наричаме делимо?", "Числото, което делим", "Числото, на което делим", "Резултата от делението"],
        ["Как наричаме числата, които умножаваме?", "Множители", "Събираеми", "Делители"],
        ["Как се нарича резултатът от умножението?", "Произведение", "Частно", "Сбор"],
        ["Как се нарича резултатът от делението?", "Частно", "Разлика", "Произведение"],
        ["Как наричаме сбора на дължините на страните на една фигура?", "Обиколка", "Страна", "Връх"],
        ["Коя мерна единица е равна на 100 сантиметра?", "Метър", "Дециметър", "Час"],
        ["Как наричаме седем последователни дни?", "Седмица", "Месец", "Година"],
        ["Кое число наричаме делител?", "Числото, на което делим", "Числото, което делим", "Резултата от делението"],
        ["Коя мерна единица е равна на 10 сантиметра?", "Дециметър", "Метър", "Сантиметър"],
        ["Как наричаме знака +?", "Плюс", "Минус", "Равно"],
        ["Какви са числата 4, 8, 14 и 20?", "Четни", "Нечетни", "Всички са двуцифрени"],
        ["Коя фигура виждаш?", "Правоъгълник", "Квадрат", "Кръг"],
      ];
      const [prompt, answer, ...alternatives] = terms[n % terms.length];
      const question = choice(answer, [answer, ...alternatives], prompt, "Припомни си как наричаме изучените числа, фигури и мерни единици.", `Верният отговор е „${answer}“.`, n);
      return answer === "Правоъгълник" ? { ...question, visual: { kind: "shape", shape: "rectangle" } } : question;
    },
  },
};

function forSkill(skill: Skill): Practice {
  if (skill.startsWith("times-")) return { guide: timesGuide, make: (n) => timesTask(n, Number(skill.slice(6))) };
  if (skill.startsWith("mul-") || skill.startsWith("div-")) {
    const [operation, factor] = skill.split("-");
    return tablePractice(operation === "mul" ? "mul" : "div", Number(factor));
  }
  return practice[skill as keyof typeof practice];
}

export function lessonMaterial(lesson: Lesson, attempt = 0) {
  const count = 6;
  const seed = (lesson.number ?? lesson.page) * 11 + attempt * 7;
  const skills = lesson.skills.map(forSkill);
  const skillOffset = skills.length > count ? (attempt * count) % skills.length : 0;
  const questions = Array.from({ length: count }, (_, index) => {
    const skill = skills[(skillOffset + index) % skills.length];
    const question = skill.make(seed + index);
    if (question.kind !== "number") return question;
    const offset = (seed + index) % question.options.length;
    return { ...question, options: [...question.options.slice(offset), ...question.options.slice(0, offset)] };
  });

  return {
    guide: [...new Set(skills.map((skill) => skill.guide))],
    example: skills[0].make(seed + count),
    questions,
  };
}
