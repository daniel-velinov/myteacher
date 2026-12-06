import type { LessonArt as Art } from "@/learning/questions";

export function LessonArt({ art }: { art: Art }) {
  return <span aria-hidden="true" className={`lesson-art art-${art}`} />;
}
