import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EnglishExamPractice } from "@/components/english-exam-practice";
import { examSource, midtermPartAnchor, midtermSessionId, midtermTests, midtermUrl } from "@/english/midterm";
import "../../../english.css";

type Props = { params: Promise<{ test: string; part: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return midtermTests.flatMap(({ number, parts }) => parts.map(({ id }) => ({ test: String(number), part: id })));
}

function findPart({ test, part }: Awaited<Props["params"]>) {
  const exam = midtermTests.find(({ number }) => String(number) === test);
  const index = exam?.parts.findIndex(({ id }) => id === part) ?? -1;
  if (!exam || index < 0) notFound();
  return { exam, part: exam.parts[index], next: exam.parts[index + 1]?.id };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { exam, part } = findPart(await params);
  return { title: `Midterm Exam · Test ${exam.number} · ${part.skill} Part ${part.number}` };
}

export default async function MidtermPartPage({ params }: Props) {
  const { exam, part, next } = findPart(await params);
  const back = `/english#${midtermPartAnchor(exam.number, part.id)}`;

  return (
    <article className="lesson-page english-page" lang="en">
      <a href={back} className="back-link">Back to Test {exam.number}</a>
      <header className="lesson-heading english-heading">
        <div>
          <p className="eyebrow">Midterm Exam · Test {exam.number}</p>
          <h1>{part.skill} · Part {part.number}</h1>
          <p>{part.instructions}</p>
        </div>
      </header>
      <EnglishExamPractice key={`${exam.number}-${part.id}`} session={midtermSessionId(exam.number, part.id)} part={part}
        next={next ? { href: `${midtermUrl}/${exam.number}/${next}`, label: "Next part" } : undefined}
        back={{ href: back, label: `Back to Test ${exam.number}` }}
        source={{ href: examSource, label: "Original exam and recordings · Cambridge English Starters 2" }} />
    </article>
  );
}
