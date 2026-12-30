import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { findJob, findTask, WHERE_TOPIC } from '@/help/easy-jobs';
import { EasyLessonPage, TopicLessons } from '@/help/easy-view';
import { EASY_WORDS } from '@/help/easy-words';
import { HelpShell } from '@/help/help-shell';
import { HELP_CHROME, isHelpLanguage } from '@/help/manuals';

type Params = Promise<{ lang: string; role: string; lesson: string }>;

/** The list of every place, for the job that has it: the backoffice. */
const isWhere = (role: string, lesson: string) =>
  lesson === WHERE_TOPIC.id &&
  !!findJob(role)?.groups.some((group) => group.lessons.includes(WHERE_TOPIC.id));

/** A lesson of a job, or the way to one of the places: `/help/es/owner/where-floor`. */
function find(role: string, lesson: string) {
  if (!findJob(role)) return null;
  const task = findTask(role, lesson);
  if (task) return { ...task, home: role };
  const place = isWhere(role, WHERE_TOPIC.id) ? findTask(WHERE_TOPIC.id, lesson) : null;
  return place && { ...place, home: `${role}/${WHERE_TOPIC.id}` };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, role, lesson } = await params;
  if (!isHelpLanguage(lang)) return {};
  const title = isWhere(role, lesson) ? WHERE_TOPIC.title : find(role, lesson)?.lesson.title;
  return title ? { title: `${HELP_CHROME[lang].title} · ${title[lang]}` } : {};
}

/** A lesson of a job for whoever has no backoffice (DEC-065): the till, the service, the kitchen. */
export default async function JobLessonPage({ params }: { params: Params }) {
  const { lang, role, lesson } = await params;
  if (!isHelpLanguage(lang)) notFound();
  const path = (page: string) => `/help/${lang}/${page}`;
  if (isWhere(role, lesson)) {
    return (
      <HelpShell lang={lang} role="owner" page={`${role}/${lesson}`}>
        <div className="grid gap-1 text-center">
          <h2 className="text-2xl font-bold">{WHERE_TOPIC.title[lang]}</h2>
          <p className="text-muted-foreground">{EASY_WORDS[lang].choose}</p>
        </div>
        <TopicLessons lang={lang} topic={WHERE_TOPIC} path={(place) => path(`${role}/${place}`)} />
      </HelpShell>
    );
  }
  const found = find(role, lesson);
  if (!found) notFound();
  const { next } = found;
  return (
    <EasyLessonPage
      lang={lang}
      lesson={found.lesson}
      home={path(found.home)}
      next={next ? { href: path(`${next.list}/${next.lesson.id}`), lesson: next.lesson } : null}
    />
  );
}
