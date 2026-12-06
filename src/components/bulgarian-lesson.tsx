import Link from "next/link";
import { notFound } from "next/navigation";
import { bulgarianCatalogUrl, bulgarianLessons, bulgarianLessonUrl, bulgarianSections } from "@/bulgarian/catalog";
import { bulgarianMaterial, draftFor } from "@/bulgarian/questions";
import { BulgarianPractice } from "./bulgarian-practice";
import { RememberLesson, WorkedExample } from "./lesson-practice";

export function bulgarianParams() {
  return bulgarianLessons.map(({ id }) => ({ id }));
}

export function findBulgarianLesson(id: string) {
  const lesson = bulgarianLessons.find((item) => item.id === id);
  if (!lesson) notFound();
  return lesson;
}

export function BulgarianLessonScreen({ id, practice = false }: { id: string; practice?: boolean }) {
  const lesson = findBulgarianLesson(id);
  const section = bulgarianSections.find((item) => item.id === lesson.section)!;
  const next = bulgarianLessons[bulgarianLessons.indexOf(lesson) + 1];
  const url = bulgarianLessonUrl(id);
  const material = practice ? null : bulgarianMaterial(lesson);
  const draft = draftFor(lesson);

  return (
    <article className={`lesson-page language-lesson ${section.color}`}>
      {!practice && <Link href={`${bulgarianCatalogUrl}#uroci`} className="back-link">Към уроците по български език</Link>}
      <header className="lesson-heading">
        <span className="section-icon" aria-hidden="true">{section.symbol}</span>
        <div>
          <p className="eyebrow">{section.title} · стр. {lesson.pageLabel}</p>
          <h1>{lesson.title}</h1>
        </div>
      </header>
      <RememberLesson id={lesson.id} subject="bulgarian" />
      {material ? (
        <section className="work-card">
          <h2>Какво да запомним?</h2>
          {material.guide.map((item) => <p key={item}>{item}</p>)}
          <WorkedExample example={material.example} />
          <Link className="button primary" href={`${url}/uprazhnenie`} prefetch>Започни упражнението</Link>
        </section>
      ) : <BulgarianPractice key={lesson.id} lesson={lesson} nextUrl={next ? bulgarianLessonUrl(next.id) : null} />}
      {draft && (
        <section className="work-card writing-draft" aria-labelledby="draft-title">
          <h2 id="draft-title">Опитай сам</h2>
          <p>{draft.prompt}</p>
          <label className="draft-entry"><span>Твоята чернова</span><textarea rows={5} maxLength={3000} autoComplete="off" /></label>
          <fieldset className="draft-checks">
            <legend>Провери текста си</legend>
            {draft.checks.map((check) => <label key={check}><input type="checkbox" />{check}</label>)}
          </fieldset>
          <details><summary>Виж пример</summary><p>{draft.example}</p></details>
        </section>
      )}
    </article>
  );
}
