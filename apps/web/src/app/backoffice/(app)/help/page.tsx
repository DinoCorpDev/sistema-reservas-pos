import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PageHeader } from '@/components/backoffice/page-header';
import { GuideLanguages, guideLanguage, guidePath } from '@/help/backoffice-guide';
import { JobChoices } from '@/help/easy-view';

export const metadata: Metadata = { title: 'Hilfe' };

/**
 * Help (DEC-065): the guide in pictures of the four jobs — the backoffice, the till, the service
 * and the kitchen. It holds nothing of the restaurant, so everyone who is signed in may read it.
 */
export default async function BackofficeHelpPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  const t = await getTranslations();
  const { lang, query } = await guideLanguage(searchParams);
  return (
    <>
      <PageHeader
        nav="help"
        title={t('nav.help')}
        description={t('helpCenter.description')}
        actions={<GuideLanguages lang={lang} label={t('helpCenter.language')} />}
      />
      <div lang={lang} data-testid="job-choices">
        <JobChoices lang={lang} path={(job) => guidePath(query, job)} />
      </div>
    </>
  );
}
