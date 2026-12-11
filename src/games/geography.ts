export const geographyPlaces = {
  sofia: {
    name: "Храм-паметник „Св. Александър Невски“", location: "София",
    description: "Голям храм със зелени и златни куполи.",
    fact: "Храм-паметникът „Св. Александър Невски“ се намира в центъра на София.",
  },
  plovdiv: {
    name: "Античният театър", location: "Пловдив",
    description: "Каменни редове със седалки обграждат открита сцена с колони.",
    fact: "Античният театър в Пловдив е построен през римската епоха. И днес на сцената му има представления.",
  },
  varna: {
    name: "Катедрала „Успение Богородично“", location: "Варна",
    description: "Каменна катедрала с висока камбанария и блестящи куполи.",
    fact: "Катедралата „Успение Богородично“ с позлатените си куполи е в центъра на Варна.",
  },
  tsarevets: {
    name: "Крепостта Царевец", location: "Велико Търново",
    description: "Крепостни стени се издигат по склоновете на хълм.",
    fact: "Царевец е крепост във Велико Търново. На хълма се е намирал дворецът на българските царе.",
  },
  lovech: {
    name: "Покритият мост", location: "Ловеч",
    description: "Дълъг мост с покрив и прозорци минава над река.",
    fact: "Покритият мост в Ловеч минава над река Осъм. Вътре има магазини.",
  },
  nesebar: {
    name: "Църква „Христос Пантократор“", location: "Несебър",
    description: "Старинна църква с арки от червени тухли и камък.",
    fact: "Църквата „Христос Пантократор“ се намира в стария Несебър, на брега на Черно море.",
  },
  "rila-monastery": {
    name: "Рилският манастир", location: "Рила",
    description: "Манастирски двор и църква с раирани арки на фона на планински склон.",
    fact: "Рилският манастир е в планината Рила. В двора му се издига средновековната Хрельова кула.",
  },
  shipka: {
    name: "Паметникът на свободата", location: "Стара планина",
    description: "Висок каменен паметник във формата на кула се издига на хълм.",
    fact: "Паметникът на свободата при Шипченския проход в Стара планина напомня за защитниците на прохода.",
  },
  boyana: {
    name: "Боянската църква", location: "София",
    description: "Малка старинна църква от камък и тухли.",
    fact: "Боянската църква е в квартал Бояна в София. Тя е известна със средновековните си стенописи.",
  },
  belogradchik: {
    name: "Белоградчишките скали", location: "Белоградчик",
    description: "Червеникави скални кули стърчат над зелен пейзаж.",
    fact: "Белоградчишките скали се издигат край Белоградчик. Червеникавите им форми приличат на кули, хора и животни.",
  },
  prohodna: {
    name: "Пещерата Проходна", location: "Карлуково",
    description: "В скалния таван на пещерата се виждат два отвора във формата на очи.",
    fact: "Пещерата Проходна е край село Карлуково. Два отвора в тавана ѝ приличат на очи.",
  },
  devetashka: {
    name: "Деветашката пещера", location: "Деветаки",
    description: "Голяма пещерна зала с отвори, през които влиза дневна светлина.",
    fact: "Деветашката пещера е край село Деветаки. През отворите в тавана светлина стига до огромната ѝ зала.",
  },
  "rila-lakes": {
    name: "Седемте рилски езера", location: "Рила",
    description: "Няколко езера са разположени на различни височини сред планински склонове.",
    fact: "Седемте рилски езера са образувани от ледници. Сред тях са Бъбрека, Окото и Сълзата.",
  },
  vihren: {
    name: "Връх Вихрен", location: "Пирин",
    description: "Стръмен, светъл скалист връх се издига над планински склон.",
    fact: "Вихрен е най-високият връх в Пирин.",
  },
  melnik: {
    name: "Мелнишките пирамиди", location: "Мелник",
    description: "Светли пясъчни склонове образуват остри ръбове и върхове.",
    fact: "Край Мелник дъждът и вятърът постепенно оформят пясъчните склонове като пирамиди.",
  },
  madara: {
    name: "Мадарският конник", location: "Мадара",
    description: "Във висока скална стена се вижда издялана фигура на конник.",
    fact: "Мадарският конник е издялан в скалите край село Мадара близо до Шумен.",
  },
  srebarna: {
    name: "Езерото Сребърна", location: "Край Силистра",
    description: "Спокойно езеро с нисък бряг и тръстики.",
    fact: "Езерото Сребърна е близо до Дунав и Силистра. В резервата гнездят къдроглави пеликани.",
  },
  krushuna: {
    name: "Крушунските водопади", location: "Крушуна",
    description: "Вода се спуска по зелени скални стъпала.",
    fact: "Край село Крушуна водата се спуска на няколко стъпала и образува малки басейни.",
  },
} as const;

export type GeographyPlace = keyof typeof geographyPlaces;
type Trio = readonly [GeographyPlace, GeographyPlace, GeographyPlace];
type ChoiceChallenge = { kind: "choice"; place: GeographyPlace; options: Trio; askFor: "location" | "name" };
type MatchChallenge = { kind: "match"; places: Trio };
type PuzzleChallenge = { kind: "puzzle"; place: GeographyPlace; options: Trio; tile: number };
export type GeographyChallenge = ChoiceChallenge | MatchChallenge | PuzzleChallenge;

type Route = {
  title: string;
  places: Trio;
  puzzles: readonly [PuzzleChallenge, PuzzleChallenge];
  askFor: ChoiceChallenge["askFor"];
};

const routes: readonly Route[] = [
  {
    title: "В големите градове", places: ["sofia", "plovdiv", "varna"], askFor: "location",
    puzzles: [
      { kind: "puzzle", place: "sofia", options: ["varna", "sofia", "nesebar"], tile: 1 },
      { kind: "puzzle", place: "varna", options: ["sofia", "rila-monastery", "varna"], tile: 4 },
    ],
  },
  {
    title: "Из старите градове", places: ["tsarevets", "lovech", "nesebar"], askFor: "name",
    puzzles: [
      { kind: "puzzle", place: "tsarevets", options: ["shipka", "belogradchik", "tsarevets"], tile: 4 },
      { kind: "puzzle", place: "nesebar", options: ["nesebar", "boyana", "rila-monastery"], tile: 1 },
    ],
  },
  {
    title: "Храмове и паметници", places: ["rila-monastery", "shipka", "boyana"], askFor: "name",
    puzzles: [
      { kind: "puzzle", place: "rila-monastery", options: ["boyana", "rila-monastery", "nesebar"], tile: 4 },
      { kind: "puzzle", place: "shipka", options: ["tsarevets", "shipka", "madara"], tile: 1 },
    ],
  },
  {
    title: "Сред скалите", places: ["belogradchik", "prohodna", "devetashka"], askFor: "name",
    puzzles: [
      { kind: "puzzle", place: "prohodna", options: ["devetashka", "madara", "prohodna"], tile: 4 },
      { kind: "puzzle", place: "belogradchik", options: ["belogradchik", "melnik", "madara"], tile: 1 },
    ],
  },
  {
    title: "В планините", places: ["rila-lakes", "vihren", "melnik"], askFor: "name",
    puzzles: [
      { kind: "puzzle", place: "vihren", options: ["vihren", "rila-lakes", "melnik"], tile: 4 },
      { kind: "puzzle", place: "rila-lakes", options: ["srebarna", "vihren", "rila-lakes"], tile: 4 },
    ],
  },
  {
    title: "На север", places: ["madara", "srebarna", "krushuna"], askFor: "name",
    puzzles: [
      { kind: "puzzle", place: "krushuna", options: ["srebarna", "krushuna", "devetashka"], tile: 4 },
      { kind: "puzzle", place: "madara", options: ["prohodna", "belogradchik", "madara"], tile: 1 },
    ],
  },
];

export function rotateGeographyOptions(places: Trio, offset: number): Trio {
  const start = offset % places.length;
  return [places[start], places[(start + 1) % 3], places[(start + 2) % 3]];
}

export const geographyRoutes = routes.map(({ title, places, puzzles, askFor }) => {
  const [first, second, third] = places;
  const challenges: GeographyChallenge[] = [
    { kind: "choice", place: first, options: places, askFor },
    { kind: "match", places },
    { kind: "choice", place: second, options: places, askFor },
    puzzles[0],
    { kind: "choice", place: third, options: places, askFor },
    puzzles[1],
  ];
  return { title, challenges };
});

export const geographyChallenges = geographyRoutes.flatMap(({ title, challenges }, routeIndex) =>
  challenges.map((challenge) => ({ route: title, routeIndex, challenge })),
);
