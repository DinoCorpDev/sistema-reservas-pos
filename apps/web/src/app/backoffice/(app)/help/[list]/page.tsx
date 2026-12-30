import { Button } from '@pos/ui/button';
import { ArrowLeftIcon, PrinterIcon } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { PageHeader } from '@/components/backoffice/page-header';
import { GuideLanguages, guideLanguage, guidePath } from '@/help/backoffice-guide';
import { findJob, WHERE_TOPIC } from '@/help/easy-jobs';
import { JobLessons, TopicLessons } from '@/help/easy-view';
import { EASY_WORDS } from '@/help/easy-words';

export const metadata: Metadata = { title: 'Hilfe' };

/** The lessons of a job, or the way to every place of the backoffice (DEC-065). */
export default async function BackofficeHelpListPage({
  params,
  searchParams,
}: {
  params: Promise<{ list: string }>;
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  const { list } = await params;
  const job = findJob(list);
  if (!job && list !== WHERE_TOPIC.id) notFound();
  const t = await getTranslations('helpCenter');
  const { lang, query } = await guideLanguage(searchParams);
  const lesson = (id: string) => guidePath(query, list, id);
  return (
    <>
      <PageHeader
        nav="help"
        title={(job ?? WHERE_TOPIC).title[lang]}
        description={EASY_WORDS[lang].choose}
        actions={
          <>
            <Button asChild variant="outline">
              <Link href={job ? guidePath(query) : guidePath(query, 'owner')}>
                <ArrowLeftIcon /> {t('back')}
              </Link>
            </Button>
            <GuideLanguages lang={lang} label={t('language')} list={[list]} />
          </>
        }
      />
      <div lang={lang} className="grid gap-8" data-testid="job-lessons">
        {job ? (
          <JobLessons
            lang={lang}
            job={job}
            path={lesson}
            where={guidePath(query, WHERE_TOPIC.id)}
          />
        ) : (
          <TopicLessons lang={lang} topic={WHERE_TOPIC} path={lesson} />
        )}
      </div>
      {job ? (
        <p className="mt-10">
          <Link
            href={`/help/${lang}/${job.id}`}
            target="_blank"
            className="inline-flex min-h-11 items-center gap-2 text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            <PrinterIcon className="size-4" aria-hidden /> {t('manual')}
          </Link>
        </p>
      ) : null}
    </>
  );
}
