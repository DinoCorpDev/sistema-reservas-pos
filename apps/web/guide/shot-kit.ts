import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import type { Locator, Page } from '@playwright/test';

/**
 * Tools of the picture guide (DEC-062): find a button by its text in either language, take a
 * screenshot, and record where the things to tap are, so the guide draws its numbers on them.
 */
export type GuideLanguage = 'de' | 'es';

const WEB = resolve(import.meta.dirname, '..');
// sharp comes with Next; it is not a dependency of its own.
const sharp = createRequire(createRequire(import.meta.url).resolve('next/package.json'))(
  'sharp',
) as (input: Buffer) => {
  webp(options: { quality: number }): { toBuffer(): Promise<Buffer> };
};

/** On Windows an antivirus or an editor may hold a file for a moment: it is tried again. */
async function write(path: string, content: Buffer | string): Promise<void> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      writeFileSync(path, content);
      return;
    } catch (error) {
      if (attempt === 10) throw error;
      await new Promise((done) => setTimeout(done, 300));
    }
  }
}

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = '', out = new Map<string, string>()): Map<string, string> {
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') out.set(path, value);
    else flatten(value, path, out);
  }
  return out;
}

function messagesOf(lang: GuideLanguage): Map<string, string> {
  const dir = join(WEB, 'messages', lang);
  const all = new Map<string, string>();
  for (const file of readdirSync(dir)) {
    flatten(JSON.parse(readFileSync(join(dir, file), 'utf8')) as Tree, '', all);
  }
  return all;
}

const MESSAGES = { de: messagesOf('de'), es: messagesOf('es') };

/**
 * The words of the screen in the language being captured, from its German text. Several keys may
 * share it: when their translations differ, `under` says which part of the messages is meant.
 */
export function wordsIn(lang: GuideLanguage) {
  return (german: string, under = ''): string => {
    // A whole key names one text, even when another key starts like it.
    if (MESSAGES.de.get(under) === german) return MESSAGES[lang].get(under) ?? german;
    const found = new Set<string>();
    const keys: string[] = [];
    for (const [key, value] of MESSAGES.de) {
      if (value !== german || !key.startsWith(under)) continue;
      found.add(MESSAGES[lang].get(key) ?? value);
      keys.push(key);
    }
    if (found.size === 1) return [...found][0]!;
    throw new Error(
      found.size === 0
        ? `No message «${german}» under «${under}»`
        : `«${german}» is ambiguous in ${lang}: ${keys.map((k) => `${k}=${MESSAGES[lang].get(k)}`).join(' | ')}`,
    );
  };
}

export interface Shot {
  /** Size in CSS pixels, for the layout. */
  width: number;
  height: number;
  /** What to tap, in the order of the numbers: x, y, width and height in percent of the picture. */
  marks: Spot[];
  /** More places on the same picture, by name: the one-tap-at-a-time guide points at them (DEC-063). */
  spots?: Record<string, Spot>;
}

type Spot = [x: number, y: number, width: number, height: number];

interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

const round = (value: number) => Math.round(value * 100) / 100;

/** Saves pictures and their marks for one language: `public/help/<lang>` and `shots.<lang>.json`. */
export class ShotBook {
  private readonly shots: Record<string, Shot> = {};
  /** Marks out of their picture: the run goes on and reports them all at the end. */
  readonly problems: string[] = [];
  private readonly dir: string;

  constructor(private readonly lang: GuideLanguage) {
    this.dir = join(WEB, 'public', 'help', lang);
    mkdirSync(this.dir, { recursive: true });
  }

  /**
   * One picture. Without `around` it is the whole screen (phones); with it, only that part and a
   * margin, so it can be read on a phone (backoffice).
   */
  async take(
    page: Page,
    id: string,
    marks: Locator[] = [],
    {
      around,
      margin = 16,
      tall,
      also = {},
    }: {
      around?: Locator | Locator[];
      margin?: number | [vertical: number, horizontal: number];
      tall?: number;
      also?: Record<string, Locator>;
    } = {},
  ): Promise<void> {
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.mouse.move(0, 0);
    // Toasts and animations would cover what the picture explains.
    const quiet = await page.addStyleTag({
      content:
        '[data-sonner-toaster]{display:none!important} *{caret-color:transparent!important;animation-duration:0s!important;transition-duration:0s!important}' +
        // The sticky bar of the backoffice would lie over the part of the page in the picture.
        (around ? ' header{position:static!important}' : ''),
    });
    await page.waitForTimeout(350);
    const view = page.viewportSize()!;
    let clip: Area = { x: 0, y: 0, ...view };
    if (around) {
      const parts = Array.isArray(around) ? around : [around];
      await parts[0]!.evaluate((element, high) => {
        const room = window.innerHeight - element.getBoundingClientRect().height;
        element.scrollIntoView({ block: high || room < 0 ? 'start' : 'center' });
        if (high || room < 0) window.scrollBy(0, -40);
      }, tall !== undefined);
      await page.waitForTimeout(100);
      const boxes = await Promise.all(parts.map(async (part) => (await part.boundingBox())!));
      const left = Math.min(...boxes.map((box) => box.x));
      const top = Math.min(...boxes.map((box) => box.y));
      const right = Math.max(...boxes.map((box) => box.x + box.width));
      const bottom = Math.max(...boxes.map((box) => box.y + box.height));
      const [vertical, horizontal] = Array.isArray(margin) ? margin : [margin, margin];
      const x = Math.max(0, left - horizontal);
      const y = Math.max(0, top - vertical);
      clip = {
        x,
        y,
        width: Math.min(view.width, right + horizontal) - x,
        height: Math.min(tall ?? Infinity, Math.min(view.height, bottom + vertical) - y),
      };
    }
    const spotOf = async (mark: Locator, name: string | number): Promise<Spot | null> => {
      const box = await mark
        .first()
        .boundingBox({ timeout: 3_000 })
        .catch(() => null);
      if (!box) {
        this.problems.push(`${id}: mark ${name} is not on the screen`);
        return null;
      }
      const spot: Spot = [
        round(((box.x - clip.x) / clip.width) * 100),
        round(((box.y - clip.y) / clip.height) * 100),
        round((box.width / clip.width) * 100),
        round((box.height / clip.height) * 100),
      ];
      const [x, y, w, h] = spot;
      if (x < -1 || y < -1 || x + w > 101 || y + h > 101) {
        this.problems.push(`${id}: mark ${name} falls outside the picture (${spot})`);
      }
      return spot;
    };
    const areas: Spot[] = [];
    for (const [index, mark] of marks.entries()) {
      const spot = await spotOf(mark, index + 1);
      if (spot) areas.push(spot);
    }
    const spots: Record<string, Spot> = {};
    for (const [name, mark] of Object.entries(also)) {
      const spot = await spotOf(mark, name);
      if (spot) spots[name] = spot;
    }
    const png = await page.screenshot({ clip });
    await quiet.evaluate((element) => (element as HTMLElement).remove());
    await write(join(this.dir, `${id}.webp`), await sharp(png).webp({ quality: 82 }).toBuffer());
    this.shots[id] = {
      width: Math.round(clip.width),
      height: Math.round(clip.height),
      marks: areas,
      ...(Object.keys(spots).length > 0 ? { spots } : {}),
    };
  }

  /** Once, at the end: a run that stops halfway leaves the list as it was. */
  async save(): Promise<void> {
    await write(
      join(WEB, 'src', 'help', `shots.${this.lang}.json`),
      `${JSON.stringify(this.shots, null, 2)}\n`,
    );
  }
}

/**
 * Covers a QR and its code: a reader must not try to scan the one printed in the guide. The
 * codes belong to a throwaway database anyway.
 */
export async function stampExample(target: Locator, text: string): Promise<void> {
  await target.evaluate((element, label) => {
    const box = element.getBoundingClientRect();
    const stamp = document.createElement('div');
    stamp.textContent = label;
    stamp.style.cssText = `position:fixed;left:${box.x}px;top:${box.y + box.height / 2 - 20}px;width:${box.width}px;height:40px;line-height:40px;text-align:center;font:700 18px/40px sans-serif;letter-spacing:.08em;background:#ff6b5b;color:#0b0f19;border-radius:8px;z-index:99999;pointer-events:none`;
    // Inside the dialog: its focus trap hides what is outside from pointer and readers.
    (element.closest('[role=dialog]') ?? document.body).appendChild(stamp);
    const host = stamp.offsetParent ?? document.body;
    const origin = stamp.getBoundingClientRect();
    if (Math.abs(origin.x - box.x) > 1) {
      const hostBox = host.getBoundingClientRect();
      stamp.style.left = `${box.x - hostBox.x}px`;
      stamp.style.top = `${box.y - hostBox.y + box.height / 2 - 20}px`;
    }
  }, text);
}
