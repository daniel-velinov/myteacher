import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CefrColouringPractice } from "@/components/cefr-colouring-practice";
import { EnglishExamPractice } from "@/components/english-exam-practice";
import { cefrColouring, cefrListeningBack, cefrListeningSessionId, cefrListeningSets, cefrListeningUrl } from "@/english/cefr-listening";
import "../../english.css";

type Props = { params: Promise<{ activity: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return [...cefrListeningSets, cefrColouring].map(({ id }) => ({ activity: id }));
}

function findSet(id: string) {
  const set = cefrListeningSets.find((entry) => entry.id === id);
  if (!set) notFound();
  return set;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { activity } = await params;
  return { title: activity === cefrColouring.id ? cefrColouring.title : `CEFR Listening · Part 3 Set ${findSet(activity).number}` };
}

export default async function CefrListeningPage({ params }: Props) {
  const { activity } = await params;
  const colouring = activity === cefrColouring.id;
  const set = colouring ? undefined : findSet(activity);
  const title = set ? `Listening · Part 3 · Set ${set.number}` : cefrColouring.title;
  const next = set && cefrListeningSets[cefrListeningSets.indexOf(set) + 1];
  const back = { href: cefrListeningBack, label: "Back to CEFR Listening" };

  return (
    <article className="lesson-page english-page" lang="en">
      <a href={back.href} className="back-link">{back.label}</a>
      <header className="lesson-heading english-heading">
        <div>
          <p className="eyebrow">CEFR Practice Tests · Pre-A1 Starters</p>
          <h1>{title}</h1>
          <p>{set ? "Play the recording and find the matching picture." : "Listen to the instruction, then select an object and a colour in either order."}</p>
        </div>
      </header>
      {set ? (
        <EnglishExamPractice key={set.id} session={cefrListeningSessionId(set.id)} part={set}
          next={next ? { href: `${cefrListeningUrl}/${next.id}`, label: "Next set" } : undefined}
          back={back} source={{ href: set.source, label: "Original listening set · The English Room" }} />
      ) : (
        <>
          <CefrColouringPractice backHref={back.href} />
          <footer className="midterm-source">
            <a href={cefrColouring.source} target="_blank" rel="noopener noreferrer">Original activity · The English Room ↗</a>
          </footer>
        </>
      )}
    </article>
  );
}
