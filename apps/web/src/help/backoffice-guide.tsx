import { cn } from '@pos/ui/utils';
import Link from 'next/link';
import { getLocale } from 'next-intl/server';
import {
  HELP_LANGUAGE_NAMES,
  HELP_LANGUAGES,
  type HelpLanguage,
  helpLanguageOf,
  isHelpLanguage,
} from './manuals';

/** The language of the guide inside the backoffice: the one asked for, or that of the screens. */
export async function guideLanguage(
  searchParams: Promise<{ lang?: string | string[] }>,
): Promise<{ lang: HelpLanguage; query: string }> {
  const { lang } = await searchParams;
  return typeof lang === 'string' && isHelpLanguage(lang)
    ? { lang, query: `?lang=${lang}` }
    : { lang: helpLanguageOf(await getLocale()), query: '' };
}

/** The guide of each job in the backoffice (DEC-065): its four jobs, a list or a lesson. */
export const guidePath = (query: string, ...parts: string[]): string =>
  ['/backoffice/help', ...parts].join('/') + query;

export function GuideLanguages({
  lang,
  label,
  list = [],
}: {
  lang: HelpLanguage;
  label: string;
  /** The list being read. */
  list?: string[];
}) {
  return (
    <nav aria-label={label} className="flex gap-1">
      {HELP_LANGUAGES.map((code) => (
        <Link
          key={code}
          href={guidePath(`?lang=${code}`, ...list)}
          lang={code}
          aria-current={code === lang ? 'true' : undefined}
          className={cn(
            'flex min-h-11 items-center rounded-lg border px-3 text-sm font-medium hover:bg-accent',
            code === lang && 'border-primary bg-primary text-primary-foreground hover:bg-primary',
          )}
        >
          {HELP_LANGUAGE_NAMES[code]}
        </Link>
      ))}
    </nav>
  );
}
