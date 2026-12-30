import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { findJob, WHERE_TOPIC } from '@/help/easy-jobs';
import { EasyHome, JobLessons } from '@/help/easy-view';
import { EASY_WORDS } from '@/help/easy-words';
import { HelpShell } from '@/help/help-shell';
import { ManualSections } from '@/help/manual-sections';
import { OnlineOnly } from '@/help/online-only';
import { HELP_CHROME, isHelpLanguage, isHelpRole, MANUALS } from '@/help/manuals';

type Params = Promise<{ lang: string; role: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, role } = await params;
  if (!isHelpLanguage(lang) || !isHelpRole(role)) return {};
  return { title: `${HELP_CHROME[lang].title} · ${HELP_CHROME[lang].roles[role]}` };
}

/**
 * A role's manual (RNF-21): numbered steps with the exact words of the screens. The POS and
 * the KDS precache it, so it opens on the device without internet. Above it, the lessons in
 * pictures of the same job (DEC-065), which need the internet. The step-by-step guide starts with
 * «What do you want to do?» instead (DEC-063).
 */
export default async function ManualPage({ params }: { params: Params }) {
  const { lang, role } = await params;
  if (!isHelpLanguage(lang) || !isHelpRole(role)) notFound();
  if (role === 'setup') return <EasyHome lang={lang} />;
  const manual = MANUALS[lang][role];
  const job = findJob(role);
  return (
    <HelpShell lang={lang} role={role}>
      {job ? (
        <OnlineOnly className="grid gap-6 border-b pb-8 print:hidden" data-testid="job-lessons">
          <p className="text-center text-2xl font-bold">{EASY_WORDS[lang].question}</p>
          <JobLessons
            lang={lang}
            job={job}
            path={(lesson) => `/help/${lang}/${role}/${lesson}`}
            where={`/help/${lang}/${role}/${WHERE_TOPIC.id}`}
          />
        </OnlineOnly>
      ) : null}
      <article className="grid gap-6" data-testid="manual">
        <div className="grid gap-2">
          <h2 className="text-xl font-semibold">{manual.title}</h2>
          <p className="text-muted-foreground">{manual.intro}</p>
        </div>
        <ManualSections sections={manual.sections} tipLabel={HELP_CHROME[lang].tip} />
      </article>
    </HelpShell>
  );
}
