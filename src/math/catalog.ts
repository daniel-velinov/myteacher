export const sections = [
  { id: "pregovor", title: "Начален преговор", symbol: "★", color: "lilac", first: 1 },
  { id: "chisla", title: "Числата до 100", symbol: "100", color: "mint", first: 8 },
  { id: "bez-preminavane", title: "Смятане без преминаване", symbol: "+", color: "peach", first: 17 },
  { id: "s-preminavane", title: "Смятане с преминаване", symbol: "↗", color: "blue", first: 33 },
  { id: "tablici", title: "Умножение и деление", symbol: "×", color: "pink", first: 51 },
  { id: "godishen-pregovor", title: "Годишен преговор", symbol: "✦", color: "yellow", first: 107 },
] as const;

export type Section = (typeof sections)[number];

export type Skill =
  | "count" | "small" | "tens" | "word-small" | "shapes" | "measures" | "place" | "read"
  | "compare" | "dm" | "meter" | "length" | "commute-add" | "three-tens" | "vertices"
  | "perimeter" | "group-add" | "expressions" | "tens-units" | "add-tens" | "add-units"
  | "missing-add" | "no-carry" | "three-add" | "word" | "word-two" | "make-ten"
  | "cross-units" | "carry-add" | "carry-sub" | "make-100" | "from-100" | "triangles"
  | "missing-triangle" | "grid" | "groups" | "repeat-add" | "repeat-to-product" | "product" | "commute-mul"
  | "day" | "minute" | "group-mul" | "share" | "missing-factor" | "equilateral"
  | "missing-side" | "missing-leg" | "calendar" | "zero-one-mul" | "zero-one-div" | "order" | "word-mul"
  | "word-div" | "word-times" | "word-final" | "challenge" | "groups-two" | "repeat-add-two" | "sort" | "vocabulary"
  | `mul-${number}` | `div-${number}` | `times-${number}`;

type LessonRow = readonly [title: string, ...skills: Skill[]];

// The sequence follows the uploaded 2026 edition, ISBN 978-954-18-1891-6.
const rows: readonly LessonRow[] = [
  ["Числата от 0 до 20", "count"],
  ["Събиране и изваждане до 20", "small"],
  ["Десетиците до 100", "tens"],
  ["Текстови задачи до 20", "word-small"],
  ["Отсечка и познати фигури", "shapes"],
  ["Килограм, сантиметър, пари и час", "measures"],
  ["Провери се · начален преговор", "count", "small", "tens", "word-small", "shapes", "measures"],
  ["Десетици, единици и една стотица", "place", "read"],
  ["Четене, писане и броене до 100", "read", "place"],
  ["Подреди числата до 100", "sort", "place", "read"],
  ["Сравняване на числата до 100", "compare"],
  ["Числата до 100 · упражнение", "compare", "place", "sort"],
  ["Дециметър", "dm"],
  ["Метър", "meter"],
  ["Измерваме в метри, дециметри и сантиметри", "length"],
  ["Събиране и изваждане с цели десетици", "tens"],
  ["Разместително свойство на събирането", "commute-add"],
  ["Сметки с три десетици", "three-tens"],
  ["Страни и върхове на фигурите", "vertices", "shapes"],
  ["Обиколка на триъгълник, правоъгълник и квадрат", "perimeter"],
  ["Съдружително свойство на събирането и скоби", "group-add"],
  ["Разместване и групиране на събираемите", "commute-add", "group-add"],
  ["Числови изрази", "expressions"],
  ["Сметки с отделни десетици и единици", "tens-units"],
  ["Прибавяне и изваждане на цели десетици", "add-tens"],
  ["Прибавяне и изваждане на единици", "add-units"],
  ["Неизвестно събираемо", "missing-add"],
  ["Двуцифрени числа без преминаване", "no-carry"],
  ["Две действия без преминаване", "three-add"],
  ["Текстови задачи до 100", "word"],
  ["Текстови задачи с две действия", "word-two"],
  ["Без преминаване · упражнение", "no-carry", "add-tens", "missing-add", "word"],
  ["До следващата десетица и обратно", "make-ten"],
  ["Допълване до десетица · упражнение", "make-ten"],
  ["Преминаваме десетица с единици", "cross-units"],
  ["Преминаване с единици · упражнение", "cross-units"],
  ["Събиране на двуцифрени числа с преминаване", "carry-add"],
  ["Изваждане с преминаване", "carry-sub"],
  ["Изваждане с преминаване · упражнение", "carry-sub"],
  ["Събиране и изваждане с преминаване · упражнение", "carry-add", "carry-sub", "cross-units"],
  ["Допълване до 100", "make-100"],
  ["Изваждане от 100", "from-100"],
  ["Сметки до 100 с преминаване · упражнение", "carry-add", "carry-sub", "make-100", "from-100"],
  ["Видове триъгълници според страните", "triangles"],
  ["Липсваща страна на триъгълник", "missing-triangle"],
  ["Обиколка и квадратна мрежа", "grid", "perimeter"],
  ["Задачи за геометрични фигури", "vertices", "triangles", "perimeter", "missing-triangle"],
  ["Събиране и изваждане до 100 · обобщение", "place", "compare", "no-carry", "carry-add", "carry-sub"],
  ["Задачи до 100 · упражнение", "word", "word-two", "missing-add", "from-100"],
  ["Провери се · числа и фигури", "carry-add", "carry-sub", "word-two", "triangles", "length", "perimeter"],
  ["Еднакви групи", "groups"],
  ["Събиране на равни числа", "repeat-add"],
  ["По две във всяка група", "groups-two"],
  ["Равни събираеми · упражнение", "repeat-add-two"],
  ["От сбор към произведение", "repeat-to-product"],
  ["Множители и произведение", "product"],
  ["Разместително свойство на умножението", "commute-mul"],
  ["Умножение с 2", "mul-2"],
  ["Умножение с 2 · упражнение", "mul-2"],
  ["Умножение с 5", "mul-5"],
  ["Умножение с 5 · упражнение", "mul-5"],
  ["Умножение с 10", "mul-10"],
  ["Денонощие", "day"],
  ["Час и минута", "minute"],
  ["Съдружително свойство на умножението", "group-mul"],
  ["Обиколка на фигури · упражнение", "perimeter"],
  ["Разделяне на равни групи", "share"],
  ["Деление с 2", "div-2"],
  ["Деление с 2 · упражнение", "div-2"],
  ["Деление с 5", "div-5"],
  ["Деление с 5 · упражнение", "div-5"],
  ["Деление с 10", "div-10"],
  ["Умножение и деление · упражнение", "mul-2", "div-5", "mul-10", "times-2", "times-5", "times-10"],
  ["Неизвестен множител", "missing-factor"],
  ["Умножение с 3 и обиколка на равностранен триъгълник", "mul-3", "equilateral"],
  ["Деление с 3", "div-3"],
  ["Умножение и деление с 3", "mul-3", "div-3"],
  ["Таблицата на 3 · упражнение", "div-3", "mul-3"],
  ["Умножение с 4", "mul-4"],
  ["Деление с 4", "div-4"],
  ["Умножение и деление с 4", "mul-4", "div-4", "times-4"],
  ["Намиране на страна по обиколка", "missing-side"],
  ["Умножение с 6", "mul-6"],
  ["Деление с 6", "div-6"],
  ["Умножение и деление с 6", "mul-6", "div-6"],
  ["Таблицата на 6 · упражнение", "div-6", "mul-6", "equilateral", "missing-side"],
  ["Умножение с 7", "mul-7"],
  ["Деление с 7", "div-7"],
  ["Умножение и деление с 7", "mul-7", "div-7"],
  ["Седмица, месец и година", "calendar"],
  ["Умножение с 8", "mul-8"],
  ["Деление с 8", "div-8"],
  ["Умножение и деление с 8", "mul-8", "div-8"],
  ["Таблицата на 8 · упражнение", "div-8", "mul-8", "equilateral", "missing-side", "calendar"],
  ["Умножение с 9", "mul-9"],
  ["Деление с 9", "div-9"],
  ["Умножение и деление с 9", "mul-9", "div-9"],
  ["Умножение с 1 и 0", "zero-one-mul"],
  ["Деление с 1, равни числа и делимо 0", "zero-one-div"],
  ["Таблиците на 2, 5 и 10", "mul-2", "div-2", "mul-5", "div-5", "mul-10", "div-10"],
  ["Таблиците на 3, 6 и 9", "mul-3", "div-3", "mul-6", "div-6", "mul-9", "div-9"],
  ["Таблиците на 2, 4 и 8", "mul-2", "div-2", "mul-4", "div-4", "mul-8", "div-8"],
  ["Таблицата на 7 · упражнение", "div-7", "mul-7"],
  ["Таблично умножение и деление · упражнение", "order", "word-times", "missing-factor", "missing-leg", "missing-side", "minute"],
  ["Решаване на задачи · упражнение", "order", "word-times", "word-mul", "perimeter", "missing-triangle"],
  ["Провери се · годишни умения", "place", "carry-add", "div-8", "missing-factor", "triangles", "word-times", "minute"],
  ["Числата до 100 · годишен преговор", "read", "place", "compare"],
  ["Събиране и изваждане · годишен преговор", "no-carry", "carry-add", "carry-sub", "from-100", "group-add", "missing-add"],
  ["Умножение и деление · годишен преговор", "product", "commute-mul", "group-mul", "div-8", "order", "word-times"],
  ["Текстови задачи · годишен преговор", "share", "word-div", "word-times", "word-final"],
  ["Геометрични фигури · годишен преговор", "shapes", "triangles", "perimeter", "missing-triangle", "grid", "missing-side"],
  ["Дължина и време · годишен преговор", "length", "day", "minute", "calendar"],
  ["Мога самостоятелно да работя по математика", "vocabulary"],
  ["Допълнителни задачи", "challenge", "word-final", "missing-leg", "word-times"],
];

export interface Lesson {
  id: string;
  number: number | null;
  page: number;
  pageLabel: string;
  section: Section["id"];
  title: string;
  skills: Skill[];
}

export const lessons: Lesson[] = rows.map(([title, ...skills], index) => {
  const number = index + 1;
  const page = number + (number <= 8 ? 6 : 7);
  const section = [...sections].reverse().find((item) => item.first <= number)!;
  return {
    id: number <= 112 ? String(number) : number === 113 ? "samostoyatelna-trenirovka" : "predizvikatelstva",
    number: number <= 112 ? number : null,
    page,
    pageLabel: number === 8 ? "14–15" : String(page),
    section: section.id,
    title,
    skills,
  };
});

export function lessonUrl(id: string) {
  return `/urok/${id}`;
}
