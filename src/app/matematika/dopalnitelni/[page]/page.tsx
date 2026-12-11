import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { WorkbookExercise, WorkbookNotes } from "@/components/extra-practice";
import { extraMathUrl, extraPages, extraUnits } from "@/math/extra-pages";
import "../workbook.css";

type Props = { params: Promise<{ page: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return extraPages.map(({ page }) => ({ page: String(page) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params;
  return { title: `Допълнителни задачи по математика · стр. ${page}` };
}

export default async function WorkbookPage({ params }: Props) {
  const { page: slug } = await params;
  const index = extraPages.findIndex(({ page }) => String(page) === slug);
  if (index < 0) notFound();
  const { page, exercises } = extraPages[index];
  const unit = extraUnits.find(({ first, last }) => page >= first && page <= last)!;
  const image = `/math-extra/${page}.webp`;

  return (
    <article className="workbook">
      <Link href={extraMathUrl} className="back-link">Към всички допълнителни задачи</Link>
      <header className="workbook-header">
        <p className="eyebrow">Евелина Динева · Страница {page}</p>
        <h1>{unit.title}</h1>
      </header>
      <nav className="workbook-nav" aria-label="Страници на сборника">
        {index > 0 && <Link className="button secondary" href={`${extraMathUrl}/${extraPages[index - 1].page}`}>← Стр. {page - 1}</Link>}
        <a className="button secondary" href="#workbook-tasks">Към упражненията</a>
        {index + 1 < extraPages.length && <Link className="button secondary" href={`${extraMathUrl}/${extraPages[index + 1].page}`}>Стр. {page + 1} →</Link>}
      </nav>
      <div className="workbook-layout">
        <section className="work-card workbook-source" aria-label={`Оригинална страница ${page}`}>
          <details open>
            <summary>Страницата от сборника</summary>
            <a href={image}><Image src={image} alt={`Задачи от сборника, страница ${page}`}
              width={1411} height={1996} unoptimized /></a>
            <a className="workbook-enlarge" href={image} target="_blank" rel="noreferrer">Увеличи страницата в нов раздел</a>
          </details>
          <WorkbookNotes key={page} id={`${page}-page`} />
        </section>
        <section className="workbook-tasks" id="workbook-tasks" aria-labelledby="workbook-tasks-heading">
          <h2 id="workbook-tasks-heading">Упражнения за тази страница</h2>
          <p>Реши останалите задачи от страницата в черновата или в тетрадката си.</p>
          {exercises.map((exercise, index) => (
            <WorkbookExercise key={`${page}-${index}`} exercise={exercise} noteId={`${page}-${index}`} />
          ))}
        </section>
      </div>
    </article>
  );
}
