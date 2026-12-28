import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { HelpShell } from '@/help/help-shell';
import { ManualSections } from '@/help/manual-sections';
import { HELP_CHROME, isHelpLanguage, isHelpRole, MANUALS } from '@/help/manuals';
import { PictureGuide } from '@/help/picture-sections';

type Params = Promise<{ lang: string; role: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, role } = await params;
  if (!isHelpLanguage(lang) || !isHelpRole(role)) return {};
  return { title: `${HELP_CHROME[lang].title} · ${HELP_CHROME[lang].roles[role]}` };
}

/**
 * A role's manual (RNF-21): numbered steps with the exact words of the screens. The POS and
 * the KDS precache it, so it opens on the tablet without internet. The setup guide is the one in
 * pictures (DEC-062) and is read online.
 */
export default async function ManualPage({ params }: { params: Params }) {
  const { lang, role } = await params;
  if (!isHelpLanguage(lang) || !isHelpRole(role)) notFound();
  const manual = MANUALS[lang][role];
  return (
    <HelpShell lang={lang} role={role} wide={role === 'setup'}>
      <article className="grid gap-6" data-testid="manual">
        <div className="grid gap-2">
          <h2 className="text-xl font-semibold">{manual.title}</h2>
          <p className="text-muted-foreground">{manual.intro}</p>
        </div>
        {role === 'setup' ? (
          <PictureGuide lang={lang} />
        ) : (
          <ManualSections sections={manual.sections} tipLabel={HELP_CHROME[lang].tip} />
        )}
      </article>
    </HelpShell>
  );
}
