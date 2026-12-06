import type { Metadata } from "next";
import { findLesson, LessonScreen, lessonParams } from "@/components/lesson-screen";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = lessonParams;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: `Упражнение · ${findLesson(id).title}` };
}

export default async function ExercisePage({ params }: Props) {
  const { id } = await params;
  return <LessonScreen id={id} practice />;
}
