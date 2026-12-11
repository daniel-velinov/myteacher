"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import bulgarianCover from "@/app/covers/balgarski-2.webp";
import mathCover from "@/app/covers/matematika-2.webp";
import { Expression } from "./expression";
import { progressStores, useProgress, type Subject } from "./progress";

type CatalogLesson = {
  id: string;
  section: string;
  title: string;
  number: number | null;
  page: number;
  pageLabel?: string;
  href: string;
};
type Section = { id: string; title: string; color: string; symbol: string };

function Rocket() {
  return (
    <div className="space-art" aria-hidden="true">
      <div className="orbit orbit-one" /><div className="orbit orbit-two" />
      <span className="space-star star-one">✦</span><span className="space-star star-two">✧</span>
      <span className="space-star star-three">✦</span><span className="space-star star-four">✧</span>
      <span className="space-tile tile-add">+</span><span className="space-tile tile-times"><Expression text="×" /></span>
      <span className="space-tile tile-equal">=</span>
      <div className="rocket">
        <div className="rocket-fin fin-left" /><div className="rocket-fin fin-right" />
        <div className="rocket-flame"><i /></div>
        <div className="rocket-body"><div className="rocket-window"><i /><i /><b /></div></div>
      </div>
      <span className="small-planet" />
    </div>
  );
}

function lessonLabel(value: number) {
  return value === 1 ? "урок" : "урока";
}

export function Catalog({ lessons, sections, subject = "math" }: { lessons: CatalogLesson[]; sections: readonly Section[]; subject?: Subject }) {
  const language = subject === "bulgarian";
  const progress = useProgress(subject);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Section["id"] | null>(null);
  const completed = new Set(progress.completed);
  const done = lessons.filter((lesson) => completed.has(lesson.id)).length;
  const last = lessons.find((lesson) => lesson.id === progress.last);
  const first = lessons[0];
  const next = last && completed.has(last.id)
    ? lessons.slice(lessons.indexOf(last) + 1).find((lesson) => !completed.has(lesson.id)) ?? lessons.find((lesson) => !completed.has(lesson.id)) ?? last
    : last ?? first;

  const normalized = query.trim().toLocaleLowerCase("bg");
  const pageQuery = normalized.replace(/^стр\.?\s*/u, "").replace(/\s*[-–]\s*/u, "–");
  const results = lessons.filter((lesson) => {
    const matchesPage = (language || /^стр\./u.test(normalized)) &&
      (lesson.pageLabel === pageQuery || lesson.pageLabel?.split("–").includes(pageQuery));
    const matchesText = !normalized || lesson.title.toLocaleLowerCase("bg").includes(normalized)
      || String(lesson.number ?? "") === normalized || matchesPage;
    return matchesText && (selected === null || selected === lesson.section);
  });

  function selectSection(id: Section["id"] | null) {
    setSelected(id);
    document.getElementById("catalog-heading")?.focus({ preventScroll: true });
    document.getElementById("uroci")?.scrollIntoView();
  }

  return (
    <>
      <section className={language ? "hero language-hero" : "hero"} aria-labelledby="heading">
        <div className="hero-copy">
          <p className="eyebrow"><span aria-hidden="true">✷</span> {language ? "БЪЛГАРСКИ ЕЗИК" : "МАТЕМАТИКА"} · 2. КЛАС</p>
          <h1 id="heading">{language ? <>Български <em>език</em></> : <>Готови за <em>излитане?</em></>}</h1>
          <p>{language ? "Откривай звукове, подреждай думи и създавай свои истории." : "Откривай числа, решавай загадки и тренирай математика със свое темпо."}</p>
          <div className="hero-actions">
            <Link className="button primary" href={next.href}>{last ? "Продължи да учиш" : "Започни да учиш"}</Link>
            <a className="hero-link" href="#uroci">Виж уроците</a>
            {!language && <Link className="button secondary" href="/matematika/dopalnitelni">Допълнителни задачи</Link>}
          </div>
        </div>
        {language ? (
          <div className="language-art" aria-hidden="true">
            <span className="language-spark">✦</span><span className="language-spark small">✧</span>
            <span className="letter-card letter-a">А</span><span className="letter-card letter-b">Б</span><span className="letter-card letter-v">В</span>
          </div>
        ) : <Rocket />}
        <Image
          className="textbook-cover"
          src={language ? bulgarianCover : mathCover}
          alt={language ? "Корица на учебника „Български език за втори клас“" : "Корица на учебника „Математика за втори клас“"}
          loading="eager"
          unoptimized
        />
      </section>

      <section className="progress-card" aria-label="Моят напредък">
        <span className="medal" aria-hidden="true">★</span>
        <div className="progress-copy"><strong>Моят напредък</strong><span>{done} от {lessons.length} завършени урока</span></div>
        <progress value={done} max={lessons.length} aria-label="Завършени уроци" />
        <strong className="progress-percent">{Math.round(done * 100 / lessons.length)}%</strong>
      </section>

      <section className="section-picker" aria-labelledby="sections-heading">
        <h2 id="sections-heading">Избери раздел</h2>
        <div className="section-grid">
          {sections.map((section) => {
            const total = lessons.filter((lesson) => lesson.section === section.id).length;
            return (
              <button type="button" className={`section-card ${section.color}`} key={section.id} onClick={() => selectSection(section.id)} aria-pressed={selected === section.id}>
                <span className="section-icon" aria-hidden="true"><Expression text={section.symbol} /></span>
                <span><strong>{section.title}</strong><small>{total} {lessonLabel(total)}</small></span>
              </button>
            );
          })}
        </div>
      </section>

      <section id="uroci" className="lesson-catalog" aria-labelledby="catalog-heading">
        <div className="catalog-tools">
          <h2 id="catalog-heading" tabIndex={-1}>Уроци</h2>
          <label className="search"><span className="search-icon" aria-hidden="true" /><input value={query} onChange={(event) => setQuery(event.target.value)} type="search" placeholder={language ? "Търси урок или страница" : "Търси урок или номер"} aria-label={language ? "Търси урок или страница" : "Търси урок или номер"} /></label>
        </div>
        <div className="filters" aria-label="Филтрирай по раздел">
          <button type="button" aria-pressed={selected === null} onClick={() => setSelected(null)}>Всички</button>
          {sections.map((section) => <button type="button" key={section.id} aria-pressed={selected === section.id} onClick={() => setSelected(section.id)}>{section.title}</button>)}
        </div>
        <p className="result-count" aria-live="polite">{results.length} {lessonLabel(results.length)}</p>
        {results.length === 0 && <p className="empty">Няма намерени уроци. Опитай с друга {language ? "дума или страница." : "дума или номер."}</p>}
        {sections.map((section) => {
          const matching = results.filter((lesson) => lesson.section === section.id);
          if (!matching.length) return null;
          return (
            <div className="lesson-group" key={section.id}>
              <h3>{section.title}</h3>
              <ul>
                {matching.map((lesson) => {
                  const isComplete = completed.has(lesson.id);
                  return (
                    <li key={lesson.id}>
                      <Link href={lesson.href} prefetch={false} className={`lesson-card ${section.color}${isComplete ? " lesson-complete" : ""}`}>
                        <span className="section-icon" aria-hidden="true">{lesson.number ?? section.symbol}</span>
                        <span><strong>{lesson.title}</strong><small>Стр. {lesson.pageLabel ?? lesson.page}</small></span>
                        {isComplete && <span className="done-tag"><span aria-hidden="true">✓</span><span className="screen-reader-only">Готово</span></span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </section>
      {progress.last && <details className="settings"><summary>Прогрес на това устройство</summary>
        <p>Отворените и завършените уроци се пазят само в този браузър.</p>
        <button type="button" className="button secondary" onClick={() => { if (window.confirm("Да изчистим ли напредъка на този браузър?")) progressStores[subject].reset(); }}>Изчисти напредъка</button>
      </details>}
    </>
  );
}
