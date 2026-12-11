import type { Category } from "../learning/questions.ts";
import type { Pack } from "./tasks.ts";

const parts: Category[] = [
  { id: "noun", label: "Съществително име", art: "object" },
  { id: "adjective", label: "Прилагателно име", art: "quality" },
  { id: "verb", label: "Глагол", art: "action" },
];

const sounds: Category[] = [
  { id: "vowel", label: "Гласни" },
  { id: "consonant", label: "Съгласни" },
];

function classify(categories: Category[], rows: string[][][], guide: string, prompt: string): Pack {
  return {
    guide, size: rows.length,
    make(variant) {
      const row = rows[variant % rows.length];
      const answer = Object.fromEntries(row.flatMap((words, index) => words.map((word) => [word, categories[index].id])));
      const options = Object.keys(answer);
      const offset = (variant + 1) % options.length;
      return {
        kind: "classify", prompt, answer, categories,
        options: [...options.slice(offset), ...options.slice(0, offset)].reverse(),
        hint: guide,
        explanation: row.map((words, index) => `${categories[index].label} → ${words.join(", ")}`).join(". ") + ".",
      };
    },
  };
}

export const sorting = {
  "sort-parts": classify(parts, [
    [["куфар", "път"], ["жълт", "тежък"], ["пътува", "носи"]],
    [["облак", "поле"], ["сив", "широк"], ["потъмнява", "вали"]],
    [["лисица", "гора"], ["пъргава", "гъста"], ["тича", "дебне"]],
    [["молив", "тетрадка"], ["червен", "чиста"], ["рисува", "пише"]],
    [["езеро", "жаба"], ["дълбока", "зелена"], ["плува", "скача"]],
    [["лодка", "бряг"], ["дървена", "пясъчен"], ["гребе", "акостира"]],
    [["шапка", "слънце"], ["пъстра", "ярка"], ["грее", "затопля"]],
    [["дърво", "клон"], ["висока", "сух"], ["расте", "пада"]],
  ], "Съществителното назовава нещо, прилагателното казва какво е то, а глаголът назовава действие. Например „котка“, „мека“, „скача“.", "Постави думите в правилните кутии."),
  "sort-sounds": classify(sounds, [
    [["а", "е", "у"], ["п", "ж", "г"]],
    [["и", "о", "ъ"], ["т", "к", "в"]],
    [["е", "о", "а"], ["с", "з", "н"]],
    [["у", "и", "ъ"], ["р", "л", "м"]],
    [["о", "а", "и"], ["ж", "ш", "ф"]],
    [["ъ", "е", "у"], ["б", "в", "д"]],
    [["е", "и", "о"], ["г", "н", "х"]],
    [["а", "ъ", "у"], ["ц", "ч", "с"]],
  ], "Изговори звука. Гласният може сам да образува сричка, а съгласният се съчетава с гласен.", "Раздели буквите според звука, който означават."),
};
