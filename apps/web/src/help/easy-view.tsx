import { cn } from '@pos/ui/utils';
import { HouseIcon } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { DRAWINGS, type DrawingId } from './drawings';
import { findNavItem } from '@/components/backoffice/nav-items';
import { EASY_TOPICS, type EasyLesson, type EasyStep, type EasyTopic } from './easy-guide';
import { EASY_JOBS, type EasyJob, groupsOfJob, WHERE_TOPIC } from './easy-jobs';
import { EASY_WORDS } from './easy-words';
import { EasyPlayer, type EasyView, SeenTick } from './easy-player';
import { HELP_LANGUAGE_NAMES, HELP_LANGUAGES, type HelpLanguage } from './manuals';
import { SHOTS } from './shots';

/** The address of the guide; `page` is a topic, a lesson or `all`, the whole guide on one page. */
export const easyPath = (lang: HelpLanguage, page = ''): string =>
  `/help/${lang}/setup${page ? `/${page}` : ''}`;

/** The address of the page on a picture: written out, or that of an entry of the menu. */
function addressOf(page: string): string {
  if (page.startsWith('/')) return page;
  const item = findNavItem(page);
  if (!item) throw new Error(`The menu has no entry called ${page}`);
  return item.href;
}

/**
 * What a step shows of its screenshot: the whole screen, or a close-up of about a phone's width
 * around the thing to tap, never beyond the edges of the picture.
 */
export function viewOf(lang: HelpLanguage, step: EasyStep): EasyView | null {
  if (!step.shot) return null;
  const shot = SHOTS[lang][step.shot];
  const mark =
    typeof step.tap === 'number'
      ? shot.marks[step.tap - 1]
      : step.tap
        ? shot.spots?.[step.tap]
        : undefined;
  if (step.tap !== undefined && !mark) {
    throw new Error(`${step.shot} (${lang}) has nothing to tap called ${step.tap}`);
  }
  const [x = 0, y = 0, w = 100, h = 0] = mark ?? [];
  const spot = {
    x: (x / 100) * shot.width,
    y: (y / 100) * shot.height,
    width: (w / 100) * shot.width,
    height: (h / 100) * shot.height,
  };
  const close = mark && !step.whole;
  const width = Math.min(shot.width, close ? Math.max(420, spot.width * 1.15) : shot.width);
  const height = Math.min(
    shot.height,
    step.whole ? shot.height : Math.max(width * (close ? 0.95 : 1.25), spot.height * 1.3),
  );
  const around = (middle: number, size: number, limit: number) =>
    Math.min(limit - size, Math.max(0, middle - size / 2));
  const region = {
    x: around(spot.x + spot.width / 2, width, shot.width),
    y: around(spot.y + spot.height / 2, height, shot.height),
    width,
    height,
  };
  return {
    src: `/help/${lang}/${step.shot}.webp`,
    width: shot.width,
    height: shot.height,
    region,
    // A computer's screen gets the bar of a browser, with the address one sees there.
    address: step.whole && step.page && width > height ? addressOf(step.page) : null,
    spot: mark
      ? {
          x: ((spot.x - region.x) / width) * 100,
          y: ((spot.y - region.y) / height) * 100,
          width: (spot.width / width) * 100,
          height: (spot.height / height) * 100,
        }
      : null,
  };
}

function Shell({
  lang,
  page = '',
  children,
}: {
  lang: HelpLanguage;
  page?: string;
  children: ReactNode;
}) {
  return (
    <main
      lang={lang}
      className="mx-auto grid min-h-dvh max-w-5xl content-start gap-6 px-4 pt-3 pb-8"
      data-testid="easy-guide"
    >
      <header className="flex items-center justify-between gap-3">
        {page ? (
          <Link
            href={easyPath(lang)}
            className="flex min-h-11 items-center gap-2 rounded-lg border bg-card px-4 font-medium hover:bg-accent"
          >
            <HouseIcon className="size-5" aria-hidden /> {EASY_WORDS[lang].home}
          </Link>
        ) : (
          <span />
        )}
        <nav className="flex gap-1">
          {HELP_LANGUAGES.map((code) => (
            <Link
              key={code}
              href={easyPath(code, page)}
              lang={code}
              aria-current={code === lang ? 'true' : undefined}
              className={cn(
                'flex min-h-11 items-center rounded-lg px-3 font-medium hover:bg-accent',
                code === lang && 'bg-accent',
              )}
            >
              {HELP_LANGUAGE_NAMES[code]}
            </Link>
          ))}
        </nav>
      </header>
      {children}
    </main>
  );
}

/**
 * A drawing to tap. Under the mouse it rises, its words turn teal like «Next» and the drawing grows;
 * a finger gets the same colour while it presses.
 */
const TILE =
  'group overflow-hidden rounded-3xl border-4 border-[#0b0f19] bg-card shadow-card transition-[translate,scale,border-color,box-shadow] duration-200 hover:border-primary hover:shadow-[0_24px_44px_-16px_var(--glow)] active:scale-[0.98] active:border-primary motion-safe:hover:-translate-y-2 dark:border-border dark:hover:border-primary dark:active:border-primary';
const TILE_DRAWING =
  'overflow-hidden [&>svg]:transition-transform [&>svg]:duration-300 motion-safe:group-hover:[&>svg]:scale-110';
const TILE_WORDS =
  'transition-colors duration-200 group-hover:bg-primary group-hover:text-primary-foreground group-active:bg-primary group-active:text-primary-foreground';

/** One of a few big choices: its drawing, its name and a hint. */
function ChoiceTile({
  lang,
  href,
  drawing,
  title,
  hint,
}: {
  lang: HelpLanguage;
  href: string;
  drawing: DrawingId;
  title: string;
  hint: string;
}) {
  const Drawing = DRAWINGS[drawing];
  return (
    <Link href={href} className={cn(TILE, 'flex h-full items-stretch md:flex-col')}>
      <span className={cn(TILE_DRAWING, 'grid w-2/5 shrink-0 place-items-center md:w-full')}>
        <Drawing lang={lang} />
      </span>
      <span
        className={cn(TILE_WORDS, 'relative grid flex-1 content-center gap-1 p-4 md:text-center')}
      >
        <span className="text-xl leading-tight font-bold sm:text-2xl">{title}</span>
        <span className="text-muted-foreground transition-colors duration-200 group-hover:text-primary-foreground group-active:text-primary-foreground">
          {hint}
        </span>
      </span>
    </Link>
  );
}

/** «What do you want to do?»: four drawings. */
export function EasyHome({ lang }: { lang: HelpLanguage }) {
  const words = EASY_WORDS[lang];
  return (
    <Shell lang={lang}>
      <div className="grid gap-1 text-center">
        <h1 className="text-3xl font-bold sm:text-4xl">{words.question}</h1>
        <p className="text-xl text-muted-foreground">{words.choose}</p>
      </div>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {EASY_TOPICS.map((topic) => (
          <li key={topic.id}>
            <ChoiceTile
              lang={lang}
              href={easyPath(lang, topic.id)}
              drawing={topic.drawing}
              title={topic.title[lang]}
              hint={topic.hint[lang]}
            />
          </li>
        ))}
      </ul>
      <Link
        href={easyPath(lang, 'all')}
        className="mx-auto flex min-h-11 items-center px-3 text-muted-foreground underline underline-offset-4"
      >
        {words.everything}
      </Link>
    </Shell>
  );
}

function LessonTile({
  lang,
  href,
  lesson,
  number = null,
}: {
  lang: HelpLanguage;
  href: string;
  lesson: Pick<EasyLesson, 'id' | 'title' | 'drawing' | 'icon'>;
  number?: number | null;
}) {
  const Drawing = lesson.drawing ? DRAWINGS[lesson.drawing] : null;
  const Icon = lesson.icon ? findNavItem(lesson.icon)?.icon : undefined;
  return (
    <Link href={href} className={cn(TILE, 'relative flex h-full flex-col')}>
      <span className={cn(TILE_DRAWING, 'grid')}>
        {Drawing ? <Drawing lang={lang} /> : null}
        {/* The very icon the reader will look for in the menu. */}
        {Icon ? (
          <span className="grid place-items-center bg-[#d9f2f3] py-6 text-[#0b0f19]">
            <Icon className="size-14" strokeWidth={1.75} aria-hidden />
          </span>
        ) : null}
      </span>
      <span className="absolute top-2 right-2">
        <SeenTick id={lesson.id} label={EASY_WORDS[lang].seen} />
      </span>
      <span
        className={cn(
          TILE_WORDS,
          'relative grid flex-1 grid-cols-[minmax(0,1fr)] justify-items-center gap-1 bg-card p-3 text-center text-lg leading-tight font-bold hyphens-auto sm:text-xl',
          number ? 'content-start' : 'content-center',
        )}
      >
        {/* On the edge of the drawing, so it covers none of it. */}
        {number ? (
          <span className="-mt-8 grid size-10 place-items-center rounded-full border-4 border-card bg-[#0b0f19] transition-colors duration-200 group-hover:border-primary group-active:border-primary font-brand text-lg text-white">
            {number}
          </span>
        ) : null}
        {lesson.title[lang]}
      </span>
    </Link>
  );
}

/** The lessons of a topic under their headings, if they have any. */
function groupsOf(topic: EasyTopic): { title?: EasyLesson['group']; lessons: EasyLesson[] }[] {
  const groups: { title?: EasyLesson['group']; lessons: EasyLesson[] }[] = [];
  for (const lesson of topic.lessons) {
    const last = groups.at(-1);
    if (last && last.title?.es === lesson.group?.es) last.lessons.push(lesson);
    else groups.push({ title: lesson.group, lessons: [lesson] });
  }
  return groups;
}

function LessonGroup({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="grid gap-3">
      {title ? <h2 className="text-xl font-bold">{title}</h2> : null}
      <ol className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{children}</ol>
    </section>
  );
}

/** The lessons of a topic, each with its drawing; `path` is the address of one. */
export function TopicLessons({
  lang,
  topic,
  path,
}: {
  lang: HelpLanguage;
  topic: EasyTopic;
  path: (lesson: string) => string;
}) {
  return groupsOf(topic).map(({ title, lessons }) => (
    <LessonGroup key={title?.es ?? topic.id} title={title?.[lang]}>
      {lessons.map((lesson, index) => (
        <li key={lesson.id}>
          <LessonTile
            lang={lang}
            href={path(lesson.id)}
            lesson={lesson}
            number={topic.inOrder ? index + 1 : null}
          />
        </li>
      ))}
    </LessonGroup>
  ));
}

/** The lessons of a job (DEC-065); `where` is the address of the list of every place. */
export function JobLessons({
  lang,
  job,
  path,
  where,
}: {
  lang: HelpLanguage;
  job: EasyJob;
  path: (lesson: string) => string;
  where: string;
}) {
  return groupsOfJob(job).map(({ title, entries }) => (
    <LessonGroup key={title.es} title={title[lang]}>
      {entries.map((entry) => (
        <li key={entry.id}>
          <LessonTile
            lang={lang}
            href={entry.id === WHERE_TOPIC.id ? where : path(entry.id)}
            lesson={entry}
          />
        </li>
      ))}
    </LessonGroup>
  ));
}

/** The backoffice, the till, the service and the kitchen: four drawings. */
export function JobChoices({ lang, path }: { lang: HelpLanguage; path: (job: string) => string }) {
  return (
    <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {EASY_JOBS.map((job) => (
        <li key={job.id}>
          <ChoiceTile
            lang={lang}
            href={path(job.id)}
            drawing={job.drawing}
            title={job.title[lang]}
            hint={job.hint[lang]}
          />
        </li>
      ))}
    </ul>
  );
}

export function EasyTopicPage({ lang, topic }: { lang: HelpLanguage; topic: EasyTopic }) {
  const words = EASY_WORDS[lang];
  return (
    <Shell lang={lang} page={topic.id}>
      <div className="grid gap-1 text-center">
        <h1 className="text-3xl font-bold sm:text-4xl">{topic.title[lang]}</h1>
        <p className="text-xl text-muted-foreground">
          {topic.inOrder ? words.inOrder : words.choose}
        </p>
      </div>
      <TopicLessons lang={lang} topic={topic} path={(lesson) => easyPath(lang, lesson)} />
    </Shell>
  );
}

/** A lesson, one tap at a time, on the whole screen. */
export function EasyLessonPage({
  lang,
  lesson,
  home,
  next,
  inside = false,
}: {
  lang: HelpLanguage;
  lesson: EasyLesson;
  /** The list it was opened from. */
  home: string;
  next: { href: string; lesson: EasyLesson } | null;
  /** Read in the backoffice: the steps that lead into it are left out. */
  inside?: boolean;
}) {
  const Done = DRAWINGS.done;
  const steps = inside ? lesson.steps.filter((step) => !step.outside) : lesson.steps;
  return (
    <EasyPlayer
      key={lesson.id}
      lang={lang}
      id={lesson.id}
      title={lesson.title[lang]}
      steps={steps.map((step) => {
        const Drawing = step.drawing ? DRAWINGS[step.drawing] : null;
        return {
          say: step.say[lang],
          view: viewOf(lang, step),
          drawing: Drawing ? <Drawing lang={lang} /> : null,
          way: step.way ?? false,
          open: step.open && step.page ? addressOf(step.page) : null,
        };
      })}
      done={lesson.done[lang]}
      doneDrawing={<Done lang={lang} />}
      home={home}
      next={next ? { href: next.href, title: next.lesson.title[lang] } : null}
    />
  );
}
