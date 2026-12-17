import { Alert } from '@pos/ui/alert';
import type { ManualSection } from './manuals';

/** The sections of a manual: numbered steps with the screens' exact words and a tip (RNF-21). */
export function ManualSections({
  sections,
  tipLabel,
}: {
  sections: readonly ManualSection[];
  tipLabel: string;
}) {
  return (
    <>
      {sections.map((section) => (
        <section key={section.title} className="grid gap-3 break-inside-avoid">
          <h3 className="text-lg font-semibold">{section.title}</h3>
          <ol className="ml-6 grid list-decimal gap-2 leading-relaxed">
            {section.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {section.tip ? (
            <Alert>
              <strong>{tipLabel}:</strong> {section.tip}
            </Alert>
          ) : null}
        </section>
      ))}
    </>
  );
}
