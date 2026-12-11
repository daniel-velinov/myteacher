import type { Metadata } from "next";
import Link from "next/link";
import { extraMathUrl, extraPages, extraUnits } from "@/math/extra-pages";
import "./workbook.css";

export const metadata: Metadata = { title: "Допълнителни задачи по математика" };

export default function WorkbookIndex() {
  return (
    <article className="workbook">
      <Link href="/matematika" className="back-link">Към математиката</Link>
      <header className="workbook-header">
        <h1>Допълнителни задачи по математика</h1>
        <p>„Задачи за 2. клас“ от Евелина Динева · стр. 3–50</p>
        <p>Избери страница от сборника. Решавай в черновата или в тетрадката си, провери отговорите и разгледай решенията.</p>
      </header>
      <div className="workbook-index">
        {extraUnits.map(({ title, first, last }) => (
          <section className="work-card workbook-unit" key={first}>
            <h2>{title}</h2>
            <ul>
              {extraPages.filter(({ page }) => page >= first && page <= last).map(({ page }) => (
                <li key={page}><Link className="button secondary" href={`${extraMathUrl}/${page}`}>Стр. {page}</Link></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  );
}
