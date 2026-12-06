"use client";

import Link from "next/link";
import { useProgress, type Subject } from "./progress";

const labels = {
  math: { title: "Математика", description: "Завършени уроци по математика", href: "/matematika#uroci" },
  bulgarian: { title: "Български", description: "Завършени уроци по български език", href: "/balgarski#uroci" },
};

function SubjectProgress({ subject, lessonIds }: { subject: Subject; lessonIds: readonly string[] }) {
  const { completed } = useProgress(subject);
  const done = completed.filter((id) => lessonIds.includes(id)).length;
  const { title, description, href } = labels[subject];

  return (
    <Link className="header-progress-item" href={href} aria-label={`${title}, ${done} от ${lessonIds.length} завършени урока`}>
      <span className="header-progress-label">
        <span>{title}</span>
        <span className="header-progress-count">{done}/{lessonIds.length}</span>
      </span>
      <progress
        className={`header-progress-${subject}`}
        value={done}
        max={lessonIds.length}
        aria-label={description}
        aria-valuetext={`${done} от ${lessonIds.length} урока`}
      />
    </Link>
  );
}

export function HeaderProgress({ mathIds, bulgarianIds }: { mathIds: readonly string[]; bulgarianIds: readonly string[] }) {
  return (
    <div className="header-progress" role="group" aria-label="Напредък по предмети">
      <SubjectProgress subject="math" lessonIds={mathIds} />
      <SubjectProgress subject="bulgarian" lessonIds={bulgarianIds} />
    </div>
  );
}
