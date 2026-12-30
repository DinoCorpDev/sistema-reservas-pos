import { Alert } from '@pos/ui/alert';
import { cn } from '@pos/ui/utils';
import {
  ChevronDownIcon,
  FlagIcon,
  LifeBuoyIcon,
  LinkIcon,
  SettingsIcon,
  StoreIcon,
  ZoomInIcon,
} from 'lucide-react';
import { DRAWINGS } from './drawings';
import {
  CONSOLE_START,
  HELP_CHROME,
  type HelpLanguage,
  type ManualSection,
  MANUALS,
} from './manuals';
import {
  CONSOLE_PICTURES,
  GUIDE_STAGES,
  GUIDE_WORDS,
  type GuidePicture,
  type PictureStep,
  SETUP_PICTURES,
  type ShotId,
} from './picture-guide';
import { SHOTS } from './shots';

const STAGE_ICONS = [SettingsIcon, LinkIcon, StoreIcon, LifeBuoyIcon];

/** The number drawn on a screenshot and, the same, inside its sentence. */
function Mark({ children, className }: { children: string | number; className?: string }) {
  return (
    <span
      data-mark
      className={cn(
        'inline-grid size-6 shrink-0 place-items-center rounded-full bg-[#ff6b5b] align-middle text-sm leading-none font-bold text-[#0b0f19] ring-2 ring-white print:[print-color-adjust:exact]',
        className,
      )}
    >
      {children}
    </span>
  );
}

/** A sentence whose `[1]`, `[2]`… are the numbers of its screenshot. */
function Sentence({ text }: { text: string }) {
  return text.split(/(\[\d\][.,:;)]*)/).map((part, index) =>
    // The punctuation stays on the line of its number.
    index % 2 ? (
      <span key={index} className="whitespace-nowrap">
        <Mark>{part.slice(1, 2)}</Mark>
        {part.slice(3)}
      </span>
    ) : (
      part
    ),
  );
}

/**
 * Where the number goes so that it hides nothing that has to be read: the top right corner of its
 * frame, because names are above a field on the left. A small button at the end of a row has it
 * above, and a small box beside it.
 */
function markSpot(x: number, width: number): string {
  const small = width < 14;
  if (small && x > 80) return 'bottom-full left-1/2 -translate-x-1/2';
  if (width < 8) return 'top-1/2 right-full -translate-y-1/2';
  return small ? '-top-3.5 -right-3' : '-top-3.5 right-0';
}

function Screenshot({ lang, id, spot }: { lang: HelpLanguage; id: ShotId; spot?: string }) {
  const shot = SHOTS[lang][id];
  const only = spot ? shot.spots?.[spot] : undefined;
  if (spot && !only) throw new Error(`${id} (${lang}) has no place called ${spot}`);
  const phone = shot.width < 500 && shot.height > shot.width * 1.5;
  return (
    <div
      className={cn(
        'relative mx-auto w-full',
        phone
          ? 'max-w-60 rounded-[1.75rem] border-[7px] border-[#0b0f19] bg-[#0b0f19] shadow-raised'
          : 'rounded-lg border shadow-card',
      )}
      style={phone ? undefined : { maxWidth: shot.width }}
    >
      <div className="relative">
        {/* Already the right size and format, and served as is: nothing for next/image to do. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- see above */}
        <img
          src={`/help/${lang}/${id}.webp`}
          alt=""
          width={shot.width}
          height={shot.height}
          loading="lazy"
          decoding="async"
          className={cn('block h-auto w-full', phone ? 'rounded-[1.3rem]' : 'rounded-lg')}
        />
        {(only ? [only] : shot.marks).map(([x = 0, y = 0, width = 0, height = 0], index) => (
          <span
            key={index}
            data-testid="guide-mark"
            className="absolute rounded-md border-[3px] border-[#ff6b5b] print:[print-color-adjust:exact]"
            style={{
              left: `calc(${x}% - 4px)`,
              top: `calc(${y}% - 4px)`,
              width: `calc(${width}% + 8px)`,
              height: `calc(${height}% + 8px)`,
            }}
          >
            <Mark
              className={cn(
                'absolute z-10 size-5 text-xs shadow-card sm:size-6 sm:text-sm',
                markSpot(x, width),
              )}
            >
              {index + 1}
            </Mark>
          </span>
        ))}
      </div>
    </div>
  );
}

function Picture({
  picture,
  lang,
  letter,
}: {
  picture: GuidePicture;
  lang: HelpLanguage;
  letter: string;
}) {
  const Drawing = picture.drawing ? DRAWINGS[picture.drawing] : null;
  // A picture of a whole page needs the room of two to be read, and a whole table all of it.
  const width = picture.shot ? SHOTS[lang][picture.shot].width : 0;
  const wide = width > 700;
  return (
    <li
      className={cn(
        'flex break-inside-avoid flex-col overflow-hidden rounded-2xl border bg-card shadow-card',
        wide && 'sm:col-span-2',
        // The one that only shows where the menu is stays smaller.
        width > 1000 && !picture.spot && picture.shot !== 'front' && 'lg:col-span-3',
      )}
      data-testid="guide-picture"
    >
      <div
        className={cn(
          'grid flex-1 place-items-center overflow-hidden bg-muted/60',
          picture.shot && 'px-4 py-5',
        )}
      >
        {picture.shot ? <Screenshot lang={lang} id={picture.shot} spot={picture.spot} /> : null}
        {/* On a phone the picture of a whole page is too small: it opens on its own to zoom in. */}
        {wide ? (
          <a
            href={`/help/${lang}/${picture.shot}.webp`}
            target="_blank"
            className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-brand-strong hover:underline sm:hidden print:hidden"
          >
            <ZoomInIcon className="size-4" aria-hidden />
            {GUIDE_WORDS[lang].enlarge}
          </a>
        ) : null}
        {Drawing ? <Drawing lang={lang} /> : null}
      </div>
      <p className="flex gap-3 border-t p-4 text-base leading-relaxed">
        <span
          aria-hidden
          className="grid size-7 shrink-0 place-items-center rounded-lg bg-brand-soft font-brand text-sm font-bold text-brand-strong"
        >
          {letter}
        </span>
        <span>
          <Sentence text={picture.text[lang]} />
        </span>
      </p>
    </li>
  );
}

function Step({
  number,
  section,
  pictures,
  lang,
}: {
  number: number;
  section: ManualSection;
  pictures: PictureStep;
  lang: HelpLanguage;
}) {
  const words = GUIDE_WORDS[lang];
  return (
    <section id={`step-${number}`} className="grid scroll-mt-4 gap-4" data-testid="guide-step">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary font-brand text-2xl font-bold text-primary-foreground print:[print-color-adjust:exact]"
        >
          {number}
        </span>
        <div className="grid gap-1">
          <h4 className="text-xl leading-tight font-semibold">
            <span className="sr-only">
              {words.step} {number}:{' '}
            </span>
            {section.title.replace(/^\d+\.\s*/, '')}
          </h4>
          <p className="flex items-start gap-2 text-muted-foreground">
            <FlagIcon className="mt-1 size-4 shrink-0 text-brand-strong" aria-hidden />
            {pictures.goal[lang]}
          </p>
        </div>
      </div>
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pictures.pictures.map((picture, index) => (
          <Picture
            key={`${picture.shot ?? picture.drawing} ${picture.spot ?? ''}`}
            picture={picture}
            lang={lang}
            letter={String.fromCharCode(65 + index)}
          />
        ))}
      </ol>
      {/* On paper only what the reader had opened. */}
      <details className="group rounded-2xl border bg-card print:not-open:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 font-medium hover:bg-accent [&::-webkit-details-marker]:hidden">
          {words.details}
          <ChevronDownIcon
            className="size-5 text-muted-foreground transition-transform group-open:rotate-180"
            aria-hidden
          />
        </summary>
        <div className="grid gap-4 px-4 pt-1 pb-4">
          <ol className="ml-6 grid list-decimal gap-2 leading-relaxed">
            {section.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {section.tip ? (
            <Alert>
              <strong>{HELP_CHROME[lang].tip}:</strong> {section.tip}
            </Alert>
          ) : null}
        </div>
      </details>
    </section>
  );
}

/**
 * The setup guide for whoever has never seen the system (DEC-062): each step as a strip of real
 * screenshots and drawings with one short sentence each, and the whole text of the step behind
 * «More details». `withConsole` puts the console's own step 0 first.
 */
export function PictureGuide({
  lang,
  withConsole = false,
}: {
  lang: HelpLanguage;
  withConsole?: boolean;
}) {
  const words = GUIDE_WORDS[lang];
  const sections = MANUALS[lang].setup.sections;
  return (
    <div className="grid gap-10">
      <nav aria-label={words.stages} className="grid gap-3 print:hidden">
        <p className="font-medium">{words.stages}</p>
        <ol className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {GUIDE_STAGES.map((stage, index) => {
            const Icon = STAGE_ICONS[index]!;
            return (
              <li key={stage.from}>
                <a
                  href={`#step-${stage.from}`}
                  className="grid h-full content-start gap-2 rounded-2xl border bg-card p-4 shadow-card transition-colors hover:border-primary hover:bg-accent"
                >
                  <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand-strong">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="font-semibold">
                    {index + 1}. {stage.title[lang]}
                  </span>
                  <span className="text-sm text-muted-foreground">{stage.text[lang]}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
      <p className="flex flex-wrap items-center gap-2 rounded-2xl bg-muted px-4 py-3">
        <Mark>1</Mark>
        <Mark>2</Mark>
        <span className="min-w-0 flex-1 basis-60">
          {words.numbers} <span className="text-muted-foreground">{words.restaurant}</span>
        </span>
      </p>
      {withConsole ? (
        <Step number={0} section={CONSOLE_START[lang]} pictures={CONSOLE_PICTURES} lang={lang} />
      ) : null}
      {GUIDE_STAGES.map((stage, index) => (
        <div key={stage.from} className="grid gap-10">
          <h3 className="flex items-baseline gap-3 border-b-2 border-primary pb-2 font-brand text-2xl font-bold">
            {index + 1}. {stage.title[lang]}
            <span className="font-sans text-base font-normal text-muted-foreground">
              {stage.text[lang]}
            </span>
          </h3>
          {sections.slice(stage.from - 1, stage.to).map((section, offset) => (
            <Step
              key={section.title}
              number={stage.from + offset}
              section={section}
              pictures={SETUP_PICTURES[stage.from - 1 + offset]!}
              lang={lang}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
