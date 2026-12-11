export type HistoryImage = {
  asset: string;
  credit: string;
  note?: string;
  license?: { label: string; url: string };
} & ({ file: string; sourceUrl?: never } | { sourceUrl: string; file?: never });

export type HistoryPair = {
  id: string;
  person: string;
  object: string;
  fact: string;
  source: { label: string; url: string };
  portrait: HistoryImage;
  artifact: HistoryImage;
};

export const historyPairs: readonly HistoryPair[] = [
  {
    id: "paisiy",
    person: "Паисий Хилендарски",
    object: "„История славянобългарска“",
    fact: "Паисий Хилендарски завършва „История славянобългарска“ през 1762 г. В нея разказва за миналото на българите.",
    source: { label: "Национална библиотека „Св. св. Кирил и Методий“", url: "https://www.nationallibrary.bg/www/2022/05/03/paisii-hilendarski/" },
    portrait: { asset: "paisiy-koyu-denchev", sourceUrl: "https://historymuseum.org/1906_paisiy/", credit: "Кою Денчев", note: "Портрет от Кою Денчев" },
    artifact: {
      asset: "istoriya", file: "Istoriya-slavyanobulgarska.jpg", credit: "I. Stankov", note: "Страница от Зографската чернова",
      license: { label: "CC BY-SA 3.0", url: "https://creativecommons.org/licenses/by-sa/3.0/" },
    },
  },
  {
    id: "beron",
    person: "Петър Берон",
    object: "„Рибен буквар“",
    fact: "Петър Берон написва „Рибния буквар“, за да помага на децата да учат. Книгата е издадена през 1824 г.",
    source: { label: "Национален исторически музей", url: "https://historymuseum.org/riben-bukvar-200/" },
    portrait: { asset: "beron", file: "Nikolai Pavlovich - Portret na d-r Petar Beron.jpg", credit: "Николай Павлович / Национална галерия" },
    artifact: { asset: "bukvar", file: "Beron Primer title page.png", credit: "Световна дигитална библиотека / Библиотека на Конгреса", note: "Заглавна страница" },
  },
  {
    id: "botev",
    person: "Христо Ботев",
    object: "Параход „Радецки“",
    fact: "Христо Ботев пише последните си писма на борда на парахода „Радецки“ по Дунав.",
    source: { label: "Министерство на културата", url: "https://mc.government.bg/новини/завърши-ремонтът-на-кораба-музей-раде/" },
    portrait: { asset: "botev", file: "Hristo-Botev-circa-1875.jpg", credit: "Български исторически архив / Национална библиотека" },
    artifact: { asset: "radetski", file: "Radetzky (1851) 1.jpg", credit: "Неизвестен автор / Морски вестник", note: "Архивно изображение" },
  },
  {
    id: "rayna",
    person: "Райна Княгиня",
    object: "Знамето на панагюрските въстаници",
    fact: "Райна Княгиня извезва главното знаме на панагюрските въстаници за Априлското въстание през 1876 г.",
    source: { label: "Исторически музей – Панагюрище", url: "https://museumpan.com/node/2000" },
    portrait: { asset: "rayna", file: "Rayna Knyaginya.jpg", credit: "Неизвестен фотограф / Europeana" },
    artifact: { asset: "zname", file: "Zname Aprilskoto vastanie.jpg", credit: "Wikimedia Commons", note: "Изображение на знамето" },
  },
  {
    id: "vazov",
    person: "Иван Вазов",
    object: "„Под игото“",
    fact: "Иван Вазов разказва в „Под игото“ за живота на българите преди Освобождението. Романът излиза като книга през 1894 г.",
    source: { label: "Столична библиотека", url: "https://serdica.libsofia.bg/items/show/15926" },
    portrait: { asset: "vazov", file: "G Evstatiev Portrait of I Vasov3.jpg", credit: "Георги Евстатиев" },
    artifact: { asset: "podigoto", file: "Под игото Титул.jpg", credit: "Wikimedia Commons", note: "Заглавна страница от 1894 г." },
  },
  {
    id: "sofroniy",
    person: "Софроний Врачански",
    object: "„Неделник“",
    fact: "Софроний Врачански издава „Неделник“ през 1806 г. Книгата събира текстове за неделите и църковните празници.",
    source: { label: "Регионален исторически музей – Враца", url: "https://www.vratsamuseum.com/en/kdn-en/" },
    portrait: { asset: "sofroniy", file: "Софроний Врачанский.jpg", credit: "Неизвестен автор / Врачанска митрополия" },
    artifact: { asset: "nedelnik", file: "Nedelnik Sophronius of Vratsa.jpg", credit: "Софроний Врачански / Wikimedia Commons", note: "Страница от изданието от 1806 г." },
  },
  {
    id: "aleko",
    person: "Алеко Константинов",
    object: "„Бай Ганьо“",
    fact: "Алеко Константинов създава героя Бай Ганьо. Книгата с разкази за него излиза през 1895 г.",
    source: { label: "Национална библиотека „Св. св. Кирил и Методий“", url: "https://www.nationallibrary.bg/www/wp-content/uploads/2025/03/A-Kumanova-Personal-biobibliogr-2024.pdf#page=162" },
    portrait: { asset: "aleko", file: "Aleko Konstantinov by Georgi Danchov Zografina.jpg", credit: "Георги Данчов" },
    artifact: { asset: "bayganyo", file: "BASA-2097K-1-1-29(2)-Bay Ganyo in Europe.JPG", credit: "Държавна агенция „Архиви“", note: "Страница от ръкописа на „Бай Ганьо по Европа“" },
  },
  {
    id: "ficheto",
    person: "Колю Фичето",
    object: "Беленският мост",
    fact: "Колю Фичето построява каменния мост над река Янтра край град Бяла. Мостът е завършен през 1867 г.",
    source: { label: "Община Бяла", url: "https://byala.bg/bg/1717141228.html" },
    portrait: {
      asset: "ficheto", file: "Biala Kolyo Fitcheto monument.jpg", credit: "Ttaanya", note: "Паметник край Бяла",
      license: { label: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" },
    },
    artifact: { asset: "byala", file: "ByalaBridge-KF150.jpg", credit: "Kosigrim", note: "Мостът над Янтра" },
  },
];

function rotate<T>(items: readonly T[], offset: number) {
  const start = offset % items.length;
  return [...items.slice(start), ...items.slice(0, start)];
}

export function historyRound(round: number) {
  const pairs = rotate(historyPairs, round + historyPairs.length - 2);
  const boards = [];
  for (let start = 0; start < pairs.length; start += 4) {
    const people = pairs.slice(start, start + 4);
    boards.push({ people, objects: rotate([...people].reverse(), round + start + 1) });
  }
  return {
    boards,
    review: rotate(pairs, 2),
  };
}

export function historyReviewOptions(pair: HistoryPair, variant: number) {
  const others = rotate(historyPairs.filter(({ id }) => id !== pair.id), variant);
  return rotate([pair, ...others.slice(0, 2)], variant + 1);
}
