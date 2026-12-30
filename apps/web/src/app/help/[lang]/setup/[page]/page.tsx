import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EASY_TOPICS, findLesson } from '@/help/easy-guide';
import { easyPath, EasyLessonPage, EasyTopicPage } from '@/help/easy-view';
import { HelpShell } from '@/help/help-shell';
import { HELP_CHROME, isHelpLanguage, MANUALS } from '@/help/manuals';
import { PictureGuide } from '@/help/picture-sections';

type Params = Promise<{ lang: string; page: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, page } = await params;
  if (!isHelpLanguage(lang)) return {};
  const title =
    EASY_TOPICS.find((topic) => topic.id === page)?.title ?? findLesson(page)?.lesson.title;
  return {
    title: `${HELP_CHROME[lang].title} · ${title?.[lang] ?? HELP_CHROME[lang].roles.setup}`,
  };
}

/**
 * Below «What do you want to do?» (DEC-063): a topic with its drawings, a lesson of one tap at a
 * time, or `all`, the whole guide in pictures on one page (DEC-062). Read online.
 */
export default async function SetupGuidePage({ params }: { params: Params }) {
  const { lang, page } = await params;
  if (!isHelpLanguage(lang)) notFound();
  if (page === 'all') {
    const manual = MANUALS[lang].setup;
    return (
      <HelpShell lang={lang} role="setup" page="setup/all" wide>
        <article className="grid gap-6" data-testid="manual">
          <div className="grid gap-2">
            <h2 className="text-xl font-semibold">{manual.title}</h2>
            <p className="text-muted-foreground">{manual.intro}</p>
          </div>
          <PictureGuide lang={lang} />
        </article>
      </HelpShell>
    );
  }
  const topic = EASY_TOPICS.find((candidate) => candidate.id === page);
  if (topic) return <EasyTopicPage lang={lang} topic={topic} />;
  const found = findLesson(page);
  if (!found) notFound();
  const { lesson, next } = found;
  return (
    <EasyLessonPage
      lang={lang}
      lesson={lesson}
      home={easyPath(lang, found.topic.id)}
      next={next ? { href: easyPath(lang, next.id), lesson: next } : null}
    />
  );
}
