import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { guideLanguage, guidePath } from '@/help/backoffice-guide';
import { findTask } from '@/help/easy-jobs';
import { EasyLessonPage } from '@/help/easy-view';

export const metadata: Metadata = { title: 'Hilfe' };

/** A lesson read in the backoffice (DEC-065): on the whole screen, without the menu around it. */
export default async function BackofficeLessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ list: string; lesson: string }>;
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  const { list, lesson } = await params;
  const found = findTask(list, lesson);
  if (!found) notFound();
  const { lang, query } = await guideLanguage(searchParams);
  const { next } = found;
  return (
    <EasyLessonPage
      lang={lang}
      lesson={found.lesson}
      home={guidePath(query, list)}
      next={
        next ? { href: guidePath(query, next.list, next.lesson.id), lesson: next.lesson } : null
      }
      inside
    />
  );
}
