import type { BulgarianLesson, BulgarianSkill } from "./catalog.ts";
import { grammar } from "./grammar.ts";
import { sorting } from "./sorting.ts";
import type { Pack } from "./tasks.ts";
import { drafts, writing } from "./writing.ts";

const packs: Record<BulgarianSkill, Pack> = { ...grammar, ...sorting, ...writing };

export function bulgarianMaterial(lesson: BulgarianLesson, attempt = 0) {
  const count = 6;
  const skills = lesson.skills.map((skill) => packs[skill]);
  const seed = lesson.page * 3 + attempt * 5;
  const offset = skills.length > count ? (attempt * count) % skills.length : 0;
  const primary = skills[0];
  return {
    guide: [...new Set(skills.map((skill) => skill.guide))],
    example: primary.make((seed % primary.size + Math.ceil(count / skills.length)) % primary.size),
    questions: Array.from({ length: count }, (_, index) => {
      const skill = skills[(offset + index) % skills.length];
      return skill.make(seed + Math.floor(index / skills.length) + index % skills.length);
    }),
  };
}

export function draftFor(lesson: BulgarianLesson) {
  if (lesson.section !== "tekstove") return undefined;
  const key = lesson.skills[0];
  return key in drafts ? drafts[key as keyof typeof drafts] : undefined;
}
