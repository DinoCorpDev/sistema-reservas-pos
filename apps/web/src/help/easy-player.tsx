'use client';

import { Button } from '@pos/ui/button';
import { cn } from '@pos/ui/utils';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  HouseIcon,
  RotateCcwIcon,
  Volume2Icon,
  VolumeXIcon,
} from 'lucide-react';
import Link from 'next/link';
import { type ReactNode, useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { EASY_WORDS } from './easy-guide';
import type { HelpLanguage } from './manuals';

/** The part of a screenshot that a step shows, in CSS pixels, and what to tap in it. */
export interface EasyView {
  src: string;
  width: number;
  height: number;
  region: { x: number; y: number; width: number; height: number };
  /** In percent of the region. */
  spot: { x: number; y: number; width: number; height: number } | null;
}

export interface PlayerStep {
  say: string;
  view: EasyView | null;
  drawing: ReactNode;
}

const SEEN_KEY = 'zitas-guide-seen';
const SEEN_EVENT = 'zitas-guide-seen';

const readSeen = (): string => {
  try {
    return window.localStorage.getItem(SEEN_KEY) ?? '';
  } catch {
    return '';
  }
};

function markSeen(id: string): void {
  const seen = new Set(readSeen().split(' ').filter(Boolean));
  if (seen.has(id)) return;
  try {
    window.localStorage.setItem(SEEN_KEY, [...seen, id].join(' '));
  } catch {
    // Private mode: the guide works without its ticks.
  }
  window.dispatchEvent(new Event(SEEN_EVENT));
}

/** The tick of a lesson already gone through on this device. */
export function SeenTick({ id, label }: { id: string; label: string }) {
  const seen = useSyncExternalStore(
    (changed) => {
      window.addEventListener(SEEN_EVENT, changed);
      return () => window.removeEventListener(SEEN_EVENT, changed);
    },
    readSeen,
    () => '',
  );
  if (!seen.split(' ').includes(id)) return null;
  return (
    <span
      className="grid size-9 shrink-0 place-items-center rounded-full bg-success text-white"
      data-testid="easy-seen"
    >
      <CheckIcon className="size-5" strokeWidth={3} aria-hidden />
      <span className="sr-only">{label}</span>
    </span>
  );
}

/**
 * The step lives in the address (`#3`), so the browser's own «back» goes one picture back. It is
 * read once the page is there: while it renders, the address is still that of the page before.
 */
function useStep(last: number): [number, (step: number) => void] {
  const [step, setStep] = useState(1);
  useEffect(() => {
    const read = () => {
      const wanted = Number.parseInt(window.location.hash.slice(1), 10) || 1;
      setStep(Math.min(last, Math.max(1, wanted)));
    };
    read();
    window.addEventListener('popstate', read);
    window.addEventListener('hashchange', read);
    return () => {
      window.removeEventListener('popstate', read);
      window.removeEventListener('hashchange', read);
    };
  }, [last]);
  const go = useCallback((next: number) => {
    // Next adds its own state to the entry, so «back» also works from another lesson.
    window.history.pushState(null, '', `#${next}`);
    setStep(next);
  }, []);
  return [step, go];
}

/** Reads each sentence aloud with the voice of the device, once the reader has asked for it. */
function useVoice(lang: HelpLanguage, text: string) {
  const [on, setOn] = useState(false);
  const available = useSyncExternalStore(
    () => () => {},
    () => 'speechSynthesis' in window,
    () => false,
  );
  useEffect(() => {
    if (!on) return;
    const speech = new SpeechSynthesisUtterance(text.replace(/[«»]/g, ''));
    speech.lang = lang === 'de' ? 'de-DE' : 'es-ES';
    speech.rate = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
    return () => window.speechSynthesis.cancel();
  }, [on, text, lang]);
  return { available, on, toggle: () => setOn((value) => !value) };
}

/** The hand that points at what to tap; its fingertip is at the top. */
function Hand({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <span className={cn('pointer-events-none absolute z-10 block w-14', className)} style={style}>
      <svg viewBox="0 0 56 72" className="block w-full drop-shadow-lg" aria-hidden>
        <path
          d="M17 9a7 7 0 0 1 14 0v24l16 4c6 2 8 7 7 13l-4 20H17L4 49c-4-6 3-13 9-8l4 4z"
          fill="#f5cda8"
          stroke="#0b0f19"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

/** The height left for the picture between the sentence and the buttons. */
const ROOM = 'max(12rem, 100dvh - 20rem)';

/** One screenshot, close up: everything is dark except what to tap, and tapping it goes on. */
function Closeup({ view, onTap }: { view: EasyView; onTap: () => void }) {
  const { region, spot } = view;
  const share = region.width / region.height;
  // Under the button when there is room for the hand, above it when it is at the bottom, and
  // none on something that fills the picture: the ring is enough there.
  const below = !!spot && spot.y + spot.height < 78;
  const above = !!spot && !below && spot.y > 22;
  return (
    <div
      className="relative mx-auto overflow-hidden rounded-3xl border-4 border-[#0b0f19] bg-white shadow-raised"
      style={{
        aspectRatio: `${region.width} / ${region.height}`,
        width: `min(100%, 32rem, calc(${ROOM} * ${share.toFixed(3)}))`,
      }}
    >
      {/* Already the right size and format, and served as is: nothing for next/image to do. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- see above */}
      <img
        src={view.src}
        alt=""
        className="absolute max-w-none"
        style={{
          width: `${(view.width / region.width) * 100}%`,
          left: `${(-region.x / region.width) * 100}%`,
          top: `${(-region.y / region.height) * 100}%`,
        }}
      />
      {spot ? (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-hidden
            data-testid="easy-spot"
            onClick={onTap}
            className="absolute cursor-pointer rounded-xl border-4 border-[#ff6b5b] shadow-[0_0_0_200vmax_rgb(11_15_25/0.55)]"
            style={{
              left: `calc(${spot.x}% - 6px)`,
              top: `calc(${spot.y}% - 6px)`,
              width: `calc(${spot.width}% + 12px)`,
              height: `calc(${spot.height}% + 12px)`,
            }}
          />
          {below || above ? (
            <Hand
              className={cn('-ml-6 motion-safe:animate-bounce', above && '-mt-18')}
              style={{
                left: `${spot.x + spot.width / 2}%`,
                top: below ? `calc(${spot.y + spot.height}% + 10px)` : `calc(${spot.y}% - 10px)`,
                rotate: below ? undefined : '180deg',
              }}
            />
          ) : null}
        </>
      ) : null}
    </div>
  );
}

/**
 * One lesson, one thing at a time (DEC-063): a sentence, a picture and «Next». Going on is the big
 * button or the very thing the hand points at, so the reader practises the tap.
 */
export function EasyPlayer({
  lang,
  id,
  title,
  steps,
  done,
  doneDrawing,
  home,
  next,
}: {
  lang: HelpLanguage;
  id: string;
  title: string;
  steps: PlayerStep[];
  done: string;
  doneDrawing: ReactNode;
  /** Where the list of lessons is. */
  home: string;
  next: { href: string; title: string } | null;
}) {
  const words = EASY_WORDS[lang];
  const total = steps.length;
  const [at, go] = useStep(total + 1);
  const finished = at > total;
  const step = finished ? null : steps[at - 1]!;
  const upcoming = steps[at]?.view;
  const say = step?.say ?? `${words.done} ${done}`;
  const voice = useVoice(lang, say);

  useEffect(() => {
    if (finished) markSeen(id);
  }, [finished, id]);

  return (
    <main
      lang={lang}
      className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-4 px-4 pt-3 pb-4"
      data-testid="easy-player"
    >
      <header className="grid grid-cols-[minmax(0,1fr)] gap-3">
        <div className="flex items-center justify-between gap-2">
          <Button asChild variant="outline" size="icon" aria-label={words.home}>
            <Link href={home}>
              <HouseIcon />
            </Link>
          </Button>
          <h1 className="min-w-0 flex-1 text-center text-lg leading-tight font-semibold text-balance">
            {title}
          </h1>
          {voice.available ? (
            <Button
              variant={voice.on ? 'default' : 'outline'}
              size="icon"
              aria-label={words.listen}
              aria-pressed={voice.on}
              onClick={voice.toggle}
            >
              {voice.on ? <Volume2Icon /> : <VolumeXIcon />}
            </Button>
          ) : (
            <span className="size-11" />
          )}
        </div>
        <div className="flex gap-1.5" aria-hidden>
          {steps.map((_, index) => (
            <span
              key={index}
              className={cn(
                'h-2.5 flex-1 rounded-full transition-colors',
                index < at ? 'bg-primary' : 'bg-muted-foreground/20',
              )}
            />
          ))}
        </div>
      </header>

      <div className="grid flex-1 content-center justify-items-center gap-5" aria-live="polite">
        {step ? (
          <>
            <p
              className="flex min-h-20 max-w-xl items-center text-center text-2xl leading-snug font-bold text-balance sm:text-3xl"
              data-testid="easy-say"
            >
              <span>
                <span className="sr-only">{words.of(at, total)}: </span>
                {step.say}
              </span>
            </p>
            {step.view ? (
              <Closeup view={step.view} onTap={() => go(at + 1)} />
            ) : (
              <div
                className="overflow-hidden rounded-3xl border-4 border-[#0b0f19] shadow-raised"
                style={{ width: `min(100%, 32rem, calc(${ROOM} * 4 / 3))` }}
              >
                {step.drawing}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="w-[min(100%,24rem,48dvh)] overflow-hidden rounded-3xl border-4 border-[#0b0f19] shadow-raised">
              {doneDrawing}
            </div>
            <p className="max-w-xl text-center text-balance" data-testid="easy-done">
              <span className="block text-4xl font-bold">{words.done}</span>
              <span className="mt-2 block text-2xl leading-snug">{done}</span>
            </p>
          </>
        )}
        {/* The next picture is there before it is needed. */}
        {upcoming ? (
          // eslint-disable-next-line @next/next/no-img-element -- only to have it loaded
          <img src={upcoming.src} alt="" className="hidden" />
        ) : null}
      </div>

      <nav className="flex gap-3">
        {finished ? (
          <>
            <Button
              variant="outline"
              className="min-h-16 px-5"
              aria-label={words.again}
              onClick={() => go(1)}
            >
              <RotateCcwIcon />
            </Button>
            <Button
              asChild
              className="min-h-16 min-w-0 flex-1 text-xl leading-tight font-bold whitespace-normal"
            >
              {next ? (
                <Link href={next.href}>
                  <span className="grid text-center">
                    <span className="text-sm font-medium">{words.then} </span>
                    {next.title}
                  </span>
                  <ArrowRightIcon className="size-6!" />
                </Link>
              ) : (
                <Link href={home}>
                  <HouseIcon className="size-6!" /> {words.home}
                </Link>
              )}
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="outline"
              className="min-h-16 px-5"
              aria-label={words.back}
              disabled={at === 1}
              onClick={() => go(at - 1)}
            >
              <ArrowLeftIcon className="size-6!" />
            </Button>
            <Button className="min-h-16 flex-1 text-xl font-bold" onClick={() => go(at + 1)}>
              {words.next} <ArrowRightIcon className="size-6!" />
            </Button>
          </>
        )}
      </nav>
    </main>
  );
}
