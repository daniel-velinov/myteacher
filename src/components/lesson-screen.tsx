import Link from "next/link";
import { notFound } from "next/navigation";
import { RememberLesson, WorkedExample } from "@/components/lesson-practice";
import { lessonUrl, lessons, sections } from "@/math/catalog";
import { lessonMaterial } from "@/math/questions";
import { Expression } from "./expression";
import { MathPractice } from "./math-practice";

export function lessonParams() {
  return lessons.map(({ id }) => ({ id }));
}

export function findLesson(id: string) {
  const lesson = lessons.find((item) => item.id === id);
  if (!lesson) notFound();
  return lesson;
}

export function LessonScreen({ id, practice = false }: { id: string; practice?: boolean }) {
  const lesson = findLesson(id);
  const section = sections.find((item) => item.id === lesson.section)!;
  const next = lessons[lessons.indexOf(lesson) + 1];
  const url = lessonUrl(id);
  const material = practice ? null : lessonMaterial(lesson);

  return (
    <article className={`lesson-page ${section.color}`}>
      {!practice && <Link href="/matematika#uroci" className="back-link">Към уроците</Link>}
      <header className="lesson-heading">
        <span className="section-icon" aria-hidden="true"><Expression text={section.symbol} /></span>
        <div>
          <p className="eyebrow">{section.title} · стр. {lesson.pageLabel}</p>
          <h1>{lesson.title}</h1>
        </div>
      </header>
      <RememberLesson id={lesson.id} />
      {material ? (
        <section className="work-card">
          <h2>Как се решава?</h2>
          {material.guide.map((item) => <p key={item}>{item}</p>)}
          <WorkedExample example={material.example} />
          <Link className="button primary" href={`${url}/uprazhnenie`} prefetch>Започни упражнението</Link>
        </section>
      ) : <MathPractice key={lesson.id} lesson={lesson} nextUrl={next ? lessonUrl(next.id) : null} />}
    </article>
  );
}
