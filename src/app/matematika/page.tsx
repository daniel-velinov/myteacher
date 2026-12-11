import type { Metadata } from "next";
import { Catalog } from "@/components/catalog";
import { lessonUrl, lessons, sections } from "@/math/catalog";

export const metadata: Metadata = { title: "Математика за 2. клас" };

export default function Mathematics() {
  return <Catalog lessons={lessons.map(({ id, number, page, pageLabel, section, title }) => ({ id, number, page, pageLabel, section, title, href: lessonUrl(id) }))} sections={sections} />;
}
