"use client";

import type { Lesson } from "@/math/catalog";
import { lessonMaterial } from "@/math/questions";
import { LessonPractice } from "./lesson-practice";

export function MathPractice({ lesson, nextUrl }: { lesson: Lesson; nextUrl: string | null }) {
  return <LessonPractice subject="math" lessonId={lesson.id} nextUrl={nextUrl} catalogUrl="/matematika#uroci" getMaterial={(attempt) => lessonMaterial(lesson, attempt)} />;
}
