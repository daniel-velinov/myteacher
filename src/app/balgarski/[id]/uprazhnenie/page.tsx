import type { Metadata } from "next";
import { BulgarianLessonScreen, bulgarianParams, findBulgarianLesson } from "@/components/bulgarian-lesson";
import "../../language.css";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = bulgarianParams;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: `Упражнение · ${findBulgarianLesson(id).title} · Български език` };
}

export default async function BulgarianExercisePage({ params }: Props) {
  return <BulgarianLessonScreen id={(await params).id} practice />;
}
