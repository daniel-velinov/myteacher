import type { Metadata } from "next";
import Image from "next/image";
import { EnglishIllustration } from "@/components/english-practice";
import { EnglishSetActions } from "@/components/english-set-actions";
import { startersSets } from "@/english/starters";
import "./english.css";

export const metadata: Metadata = { title: "English · CEFR Practice Tests" };

export default function EnglishPage() {
  return (
    <article className="lesson-page english-page" lang="en">
      <header className="lesson-heading english-heading">
        <Image src="/english/uk-flag.svg" width={60} height={30} alt="" unoptimized />
        <h1>English</h1>
      </header>
      <section aria-labelledby="cefr-heading">
        <h2 id="cefr-heading">CEFR Practice Tests</h2>
        <p className="english-level">Pre-A1 Starters · Reading and Writing</p>
        <ul className="english-set-list">
          {startersSets.map((set) => (
            <li className="work-card english-set" key={set.id}>
              <div className="english-set-art">
                <EnglishIllustration picture={set.scene ?? set.questions[0].picture!} />
              </div>
              <div className="english-set-body">
                <p className="eyebrow">Part {set.part} · Set {set.number}</p>
                <h3>{set.title}</h3>
                <p>{set.description}</p>
                <EnglishSetActions id={set.id} part={set.part} number={set.number} total={set.questions.length} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
