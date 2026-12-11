export const bulgarianSections = [
  { id: "zvukove", title: "Звукове, букви и правопис", symbol: "А", color: "mint", first: 6 },
  { id: "chasti-na-rechta", title: "Части на речта", symbol: "Б", color: "peach", first: 28 },
  { id: "dumi", title: "Речници и думи", symbol: "А–Я", color: "blue", first: 58 },
  { id: "izrechenie", title: "Изречение", symbol: "?", color: "lilac", first: 64 },
  { id: "pregovor", title: "Преговор и самопроверка", symbol: "✓", color: "yellow", first: 74 },
  { id: "tekstove", title: "Уча се да създавам текстове", symbol: "✎", color: "pink", first: 88 },
] as const;

export type BulgarianSkill =
  | "alphabet" | "sounds" | "sort-sounds" | "sort-parts" | "stress" | "unstressed-words" | "vowels" | "vowel-spelling" | "syllables" | "letters"
  | "voicing" | "middle-consonant" | "final-consonant" | "verb" | "verb-number" | "verb-spelling"
  | "noun" | "proper" | "noun-gender" | "noun-number" | "diminutive" | "noun-spelling" | "adjective" | "adjective-gender"
  | "adjective-number" | "agreement" | "adjective-spelling" | "dictionary" | "meaning" | "phrase" | "sentence" | "statement"
  | "question" | "ask" | "word-order" | "text" | "read-write" | "speak-listen" | "communication" | "card" | "polite"
  | "retell" | "retell-details" | "pictures" | "object" | "beginning" | "animal" | "familiar" | "plant" | "message" | "similar";

type Row = readonly [page: number, title: string, ...skills: BulgarianSkill[]];

function pair(page: number, title: string, skill: BulgarianSkill): Row[] {
  return [[page, title, skill], [page + 1, `${title} · упражнение`, skill]];
}

// Printed contents, Klett, 2023, ISBN 978-954-18-1130-6. Page 87 is a section divider.
const rows: readonly Row[] = [
  [6, "Звук, буква и азбука", "alphabet"],
  [8, "Гласни и съгласни звукове", "sort-sounds", "sounds"],
  ...pair(10, "Ударени и неударени срички", "stress"),
  ...pair(12, "Правопис на думи без ударение", "unstressed-words"),
  ...pair(14, "Широки и тесни гласни", "vowels"),
  ...pair(16, "Правопис на неударени гласни", "vowel-spelling"),
  ...pair(18, "Пренасяне на нов ред", "syllables"),
  [20, "Думи с щ, я, ю, ьо, йо, дж и дз", "letters"],
  ...pair(22, "Звучни и беззвучни съгласни", "voicing"),
  ...pair(24, "Звучни пред беззвучни съгласни", "middle-consonant"),
  ...pair(26, "Звучни съгласни в края на думата", "final-consonant"),
  ...pair(28, "Глагол", "verb"),
  ...pair(30, "Число на глагола", "verb-number"),
  ...pair(32, "Изговор и правопис на глагола", "verb-spelling"),
  ...pair(34, "Съществително име", "noun"),
  ...pair(36, "Нарицателни и собствени имена", "proper"),
  ...pair(38, "Род на съществителното име", "noun-gender"),
  ...pair(40, "Число на съществителното име", "noun-number"),
  ...pair(42, "Умалителни съществителни имена", "diminutive"),
  ...pair(44, "Правопис на съществителните имена", "noun-spelling"),
  ...pair(46, "Прилагателно име", "adjective"),
  ...pair(48, "Род на прилагателното име", "adjective-gender"),
  ...pair(50, "Число на прилагателното име", "adjective-number"),
  ...pair(52, "Съгласуване на прилагателно и съществително", "agreement"),
  ...pair(54, "Изговор и правопис на прилагателните имена", "adjective-spelling"),
  [56, "Части на речта · обобщение", "sort-parts", "agreement"],
  ...pair(58, "Правописен речник", "dictionary"),
  ...pair(60, "Значение на думите", "meaning"),
  ...pair(62, "Словосъчетание", "phrase"),
  [64, "Изречение · упражнение", "sentence", "word-order"],
  ...pair(66, "Съобщително изречение", "statement"),
  [68, "Въпросително изречение", "question"],
  ...pair(70, "Образуване на въпросителни изречения", "ask"),
  ...pair(72, "Ред на думите в изречението", "word-order"),
  [74, "Правопис на гласни и съгласни · преговор", "vowel-spelling", "middle-consonant", "final-consonant"],
  [76, "Употреба на части на речта · преговор", "sort-parts", "agreement", "verb-number", "proper", "noun-number"],
  [78, "Изречение · преговор", "statement", "question", "sentence", "ask", "word-order"],
  [80, "Текст · преговор", "text"],
  [82, "Входяща самопроверка", "sounds", "syllables", "vowel-spelling", "letters", "meaning", "sentence"],
  [83, "Звукове и букви · самопроверка", "vowels", "vowel-spelling", "voicing", "middle-consonant", "final-consonant", "syllables", "unstressed-words", "letters"],
  [84, "Части на речта · самопроверка", "sort-parts", "verb-spelling", "proper", "verb-number", "adjective-gender", "agreement", "meaning"],
  [85, "Изходяща самопроверка", "sort-parts", "verb-number", "agreement", "verb-spelling", "final-consonant", "noun-spelling", "statement", "question", "sentence"],
  [86, "Какво научих за българския език във 2. клас", "sounds", "sort-parts", "statement", "question", "text"],
  ...pair(88, "Чета и пиша", "read-write"),
  ...pair(90, "Говоря и слушам", "speak-listen"),
  ...pair(92, "Общувам", "communication"),
  ...pair(94, "Пиша поздравителна картичка", "card"),
  ...pair(96, "Разговарям учтиво", "polite"),
  [98, "Преразказ · по реда на случката", "retell"],
  [99, "Преразказ · епизоди и последователност", "retell", "retell-details"],
  [100, "Разказ по поредица от картини", "pictures"],
  [101, "Разказ по картини · упражнение", "pictures"],
  ...pair(102, "Описвам предмет", "object"),
  ...pair(104, "Приказка по дадено начало", "beginning"),
  ...pair(106, "Описвам животно", "animal"),
  ...pair(108, "Приказка с познат герой", "familiar"),
  ...pair(110, "Описвам растение", "plant"),
  ...pair(112, "Пиша съобщение", "message"),
  [114, "Преразказ · вярност към текста", "retell-details", "retell"],
  [115, "Преразказ · епизоди и пропуски", "retell-details", "retell"],
  ...pair(116, "Приказка по подобие на друга", "similar"),
];

const twoPageLessons = new Set([6, 8, 20, 56, 64, 68, 74, 76, 78, 80]);

export const bulgarianLessons = rows.map(([page, title, ...skills]) => ({
  id: String(page),
  number: null,
  page,
  pageLabel: twoPageLessons.has(page) ? `${page}–${page + 1}` : String(page),
  title,
  skills,
  section: bulgarianSections.findLast((section) => section.first <= page)!.id,
}));

export type BulgarianLesson = (typeof bulgarianLessons)[number];
export const bulgarianCatalogUrl = "/balgarski";

export function bulgarianLessonUrl(id: string) {
  return `${bulgarianCatalogUrl}/${id}`;
}
