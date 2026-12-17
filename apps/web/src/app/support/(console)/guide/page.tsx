import { Alert } from '@pos/ui/alert';
import { cn } from '@pos/ui/utils';
import { BookOpenIcon, ExternalLinkIcon } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getLocale, getTranslations } from 'next-intl/server';
import { auth } from '@/auth';
import { PageHeader } from '@/components/backoffice/page-header';
import { ManualSections } from '@/help/manual-sections';
import {
  CONSOLE_START,
  HELP_CHROME,
  HELP_LANGUAGE_NAMES,
  HELP_LANGUAGES,
  helpLanguageOf,
  isHelpLanguage,
  MANUALS,
} from '@/help/manuals';

export const metadata: Metadata = { title: 'Guide' };

/**
 * The step-by-step guide inside the support console (DEC-060): creating the restaurant here,
 * then the owner's whole guide, from the first sign-in to the day's Z. The public copy at
 * `/help/<lang>/setup` is the one to send to the owner.
 */
export default async function ConsoleGuidePage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  const session = await auth();
  if (session?.user?.kind !== 'support' || !session.user.id) redirect('/support/login');
  const t = await getTranslations('supportConsole');
  const requested = (await searchParams).lang;
  const lang =
    typeof requested === 'string' && isHelpLanguage(requested)
      ? requested
      : helpLanguageOf(await getLocale());
  const manual = MANUALS[lang].setup;

  return (
    <>
      <PageHeader
        icon={<BookOpenIcon />}
        eyebrow={t('title')}
        title={t('guide.title')}
        description={t('guide.description')}
        actions={
          <nav aria-label={t('guide.language')} className="flex gap-1">
            {HELP_LANGUAGES.map((code) => (
              <Link
                key={code}
                href={`/support/guide?lang=${code}`}
                lang={code}
                aria-current={code === lang ? 'true' : undefined}
                className={cn(
                  'flex min-h-11 items-center rounded-lg border px-3 text-sm font-medium hover:bg-accent',
                  code === lang &&
                    'border-primary bg-primary text-primary-foreground hover:bg-primary',
                )}
              >
                {HELP_LANGUAGE_NAMES[code]}
              </Link>
            ))}
          </nav>
        }
      />
      <div className="grid max-w-3xl gap-6">
        <Alert>
          {t('guide.shareHint')}{' '}
          <Link
            href={`/help/${lang}/setup`}
            target="_blank"
            className="inline-flex items-center gap-1 font-medium underline underline-offset-4"
          >
            {t('guide.share')} <ExternalLinkIcon className="size-4" aria-hidden />
          </Link>
        </Alert>
        <article lang={lang} className="grid gap-6" data-testid="console-guide">
          <div className="grid gap-2">
            <h2 className="text-xl font-semibold">{manual.title}</h2>
            <p className="text-muted-foreground">{manual.intro}</p>
          </div>
          <ManualSections
            sections={[CONSOLE_START[lang], ...manual.sections]}
            tipLabel={HELP_CHROME[lang].tip}
          />
        </article>
      </div>
    </>
  );
}
