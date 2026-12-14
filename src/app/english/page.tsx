import type { Metadata } from "next";
import Image from "next/image";
import { CefrColouringActions, CefrListeningActions } from "@/components/cefr-listening-actions";
import { EnglishSetActions } from "@/components/english-set-actions";
import { MidtermPartAction } from "@/components/midterm-part-action";
import { midtermPartAnchor, midtermSources, midtermTests } from "@/english/midterm";
import { cefrColouring, cefrListeningSets } from "@/english/cefr-listening";
import { englishRoomStarters, startersSets } from "@/english/starters";
import "./english.css";

export const metadata: Metadata = { title: "English · CEFR Practice Tests and Midterm Exam" };

function EnglishSkillIcon({ skill }: { skill: "Listening" | "Reading and Writing" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {skill === "Listening" ? (
        <path d="M4 13v-2a8 8 0 0 1 16 0v2M4 12h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2Zm16 0h-2a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2Z" />
      ) : (
        <path d="M12 6C9 4 5 4 2.5 5.5V18c3-1.5 6.5-1.5 9.5.5 3-2 6.5-2 9.5-.5v-6M12 6v12.5M14.5 12.5l.8-3.1L21 3.7l2 2-5.7 5.7-2.8 1.1Z" />
      )}
    </svg>
  );
}

export default function EnglishPage() {
  return (
    <article className="lesson-page english-page" lang="en">
      <header className="lesson-heading english-heading">
        <Image src="/english/uk-flag.svg" width={60} height={30} alt="" unoptimized />
        <h1>English</h1>
      </header>
      <details className="work-card english-catalog" id="midterm">
        <summary><h2>Midterm exam 17-18 Dec</h2></summary>
        <p className="english-level">Pre-A1 Starters</p>
        <section className="english-card-layout" aria-labelledby="cefr-practice">
          <h3 className="english-group-heading" id="cefr-practice">CEFR Practice Tests</h3>
          <h4 className="english-skill-heading">Reading and Writing <EnglishSkillIcon skill="Reading and Writing" /></h4>
          <ul className="english-practice-cards" data-skill="cefr">
            {startersSets.map((set) => (
              <li className="english-practice-card" key={set.id}>
                <p className="eyebrow">Part {set.part} · Set {set.number}</p>
                <h5 className="english-card-title">{set.title}</h5>
                <p className="english-card-description">{set.description}</p>
                <EnglishSetActions id={set.id} part={set.part} number={set.number} total={set.questions.length} />
              </li>
            ))}
          </ul>
          <section className="cefr-listening" id="cefr-listening" aria-labelledby="cefr-listening-heading">
            <h4 className="english-skill-heading" id="cefr-listening-heading">Listening <EnglishSkillIcon skill="Listening" /></h4>
            <ul className="english-practice-cards" data-skill="listening">
              {cefrListeningSets.map(({ id, number, questions }) => (
                <li className="english-practice-card" key={id}>
                  <p className="eyebrow">Part 3 · Set {number}</p>
                  <h5 className="english-card-title">Choose the picture</h5>
                  <CefrListeningActions id={id} number={number} total={questions.length} />
                </li>
              ))}
              <li className="english-practice-card">
                <h5 className="english-card-title">{cefrColouring.title}</h5>
                <p className="english-card-description">Listen and paint the objects in the picture.</p>
                <CefrColouringActions />
              </li>
            </ul>
          </section>
        </section>
        <section className="english-exam-tests" aria-labelledby="midterm-practice-heading">
          <h3 className="english-group-heading" id="midterm-practice-heading">Midterm practice tests</h3>
          {midtermTests.map(({ number, parts, speakingScene }) => (
            <details className="midterm-test" key={number} open>
              <summary><h4>Test {number}</h4></summary>
              <div className="midterm-test-content" id={`midterm-test-${number}`}>
                {(["Listening", "Reading and Writing"] as const).map((skill) => (
                  <section key={skill} className="english-card-layout" aria-label={`Test ${number} · ${skill}`}>
                    <h5 className="english-skill-heading">
                      {skill}
                      <EnglishSkillIcon skill={skill} />
                    </h5>
                    <ul className="english-practice-cards" data-skill={skill === "Listening" ? "listening" : "reading"}>
                      {parts.filter((part) => part.skill === skill).map((part) => (
                        <li key={part.id} id={midtermPartAnchor(number, part.id)} className="english-practice-card" tabIndex={-1}>
                          <p className="eyebrow">Part {part.number}</p>
                          <h6 className="english-card-title">{part.title}</h6>
                          <MidtermPartAction test={number} id={part.id} label={`${skill} Part ${part.number}`} total={part.questions.length} />
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
                <details className="midterm-speaking">
                  <summary>Speaking practice</summary>
                  <p>Describe the scene aloud. Pick a card, name the object, and say where you would put it in the picture.</p>
                  <div>
                    <Image className="english-scene" src={`/english/midterm/test-${number}/speaking-scene.webp`} alt={speakingScene} width={1050} height={720} unoptimized />
                    <Image className="english-scene" src={`/english/midterm/test-${number}/speaking-cards.webp`} alt={`Eight speaking practice cards for Test ${number}`} width={875} height={1500} unoptimized />
                  </div>
                </details>
              </div>
            </details>
          ))}
        </section>
      </details>
      <section className="work-card english-references" aria-labelledby="english-references-heading">
        <h2 id="english-references-heading">References</h2>
        <ul>
          {midtermSources.map(({ href, label }) => <li key={href}><a href={href}>{label}</a></li>)}
          <li>
            <a href={englishRoomStarters} target="_blank" rel="noreferrer">
              Original practice tests · The English Room <span aria-label="(opens in a new tab)">↗</span>
            </a>
          </li>
        </ul>
      </section>
    </article>
  );
}
