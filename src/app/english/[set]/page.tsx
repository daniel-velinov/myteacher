import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EnglishPractice } from "@/components/english-practice";
import { englishUrl, startersSets } from "@/english/starters";
import "../english.css";

type Props = { params: Promise<{ set: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return startersSets.map(({ id }) => ({ set: id }));
}

function findSet(id: string) {
  const set = startersSets.find((entry) => entry.id === id);
  if (!set) notFound();
  return set;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const set = findSet((await params).set);
  return { title: `Pre-A1 Starters · Part ${set.part} Set ${set.number}` };
}

export default async function EnglishSetPage({ params }: Props) {
  const set = findSet((await params).set);
  const next = startersSets[startersSets.indexOf(set) + 1];

  return (
    <article className="lesson-page english-page" lang="en">
      <Link href={englishUrl} className="back-link">All practice sets</Link>
      <header className="lesson-heading english-heading">
        <div>
          <p className="eyebrow">Pre-A1 Starters · Reading and Writing</p>
          <h1>Part {set.part} · Set {set.number}</h1>
          <p>Look and read. Choose Yes or No.</p>
        </div>
      </header>
      <EnglishPractice key={set.id} set={set} nextId={next?.id} />
    </article>
  );
}
