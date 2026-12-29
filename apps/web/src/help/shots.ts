import type { HelpLanguage } from './manuals';
import type { ShotId } from './picture-guide';
import SHOTS_DE from './shots.de.json';
import SHOTS_ES from './shots.es.json';

/** A screenshot of the guides, as `guide:shots` recorded it (DEC-062). */
export interface Shot {
  width: number;
  height: number;
  /** What to tap, in the order of the numbers: x, y, width and height in percent. */
  marks: number[][];
  /** More places on the same picture, by name. */
  spots?: Record<string, number[]>;
}

export const SHOTS: Record<HelpLanguage, Record<ShotId, Shot>> = { de: SHOTS_DE, es: SHOTS_ES };
