import type { Metadata } from "next";
import { Catalog } from "@/components/catalog";
import { bulgarianLessons, bulgarianLessonUrl, bulgarianSections } from "@/bulgarian/catalog";
import "./language.css";

export const metadata: Metadata = {
  title: "Български език за 2. клас",
  description: "Уроци, правописни упражнения и задачи за създаване на текст за втори клас.",
};

export default function Bulgarian() {
  const lessons = bulgarianLessons.map(({ id, number, page, pageLabel, section, title }) => ({
    id, number, page, pageLabel, section, title, href: bulgarianLessonUrl(id),
  }));
  return (
    <>
      <Catalog lessons={lessons} sections={bulgarianSections} subject="bulgarian" />
      <p className="language-source">По темите от „Български език за втори клас“, „Клет България“ и „Булвест 2000“, 2023 г.</p>
    </>
  );
}
