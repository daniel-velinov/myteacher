"use client";

import { bulgarianCatalogUrl, type BulgarianLesson } from "@/bulgarian/catalog";
import { bulgarianMaterial } from "@/bulgarian/questions";
import { LessonPractice } from "./lesson-practice";

export function BulgarianPractice({ lesson, nextUrl }: { lesson: BulgarianLesson; nextUrl: string | null }) {
  const art = lesson.section === "tekstove" || lesson.section === "izrechenie" ? "story"
    : lesson.section === "chasti-na-rechta" ? "object"
      : "letters";
  return <LessonPractice art={art} subject="bulgarian" lessonId={lesson.id} nextUrl={nextUrl} catalogUrl={`${bulgarianCatalogUrl}#uroci`} getMaterial={(attempt) => bulgarianMaterial(lesson, attempt)} />;
}
