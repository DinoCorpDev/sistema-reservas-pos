import type { ReactNode } from 'react';
import type { HelpLanguage } from './manuals';

/**
 * The drawings of the guides (DEC-062, DEC-063), for what no screenshot can show: the devices, the
 * people and the way of an order. Plain SVG in the brand's colours, so they weigh nothing, print
 * well and look the same in the dark theme (every scene brings its own background).
 */
export const INK = '#0b0f19';
export const TEAL = '#20b8bd';
export const TEAL_DARK = '#0e7f83';
export const TEAL_SOFT = '#d9f2f3';
export const CORAL = '#ff6b5b';
export const YELLOW = '#ffcb57';
export const MINT = '#b6e6d9';
export const SAND = '#f7f4ea';
export const GREEN = '#2fa36b';
export const GREY = '#cfd8dc';
export const WHITE = '#ffffff';
export const SKIN = { light: '#f5cda8', tan: '#d39a6d', dark: '#8f5d3e' } as const;

export const line = {
  stroke: INK,
  strokeWidth: 3,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

interface Spot {
  x: number;
  y: number;
  /** Scale; 1 by default. */
  s?: number;
}

export const at = ({ x, y, s = 1 }: Spot) => `translate(${x} ${y}) scale(${s})`;

export function Scene({ bg = TEAL_SOFT, children }: { bg?: string; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 320 240"
      className="block h-auto w-full overflow-visible"
      aria-hidden
      focusable="false"
    >
      {/* Larger than the drawing, so it fills its frame when a neighbour makes that one taller. */}
      <rect x="-400" y="-900" width="1120" height="2040" fill={bg} />
      {children}
    </svg>
  );
}

export function Label({
  x,
  y,
  size = 14,
  fill = INK,
  anchor = 'middle',
  children,
}: Spot & {
  size?: number;
  fill?: string;
  anchor?: 'start' | 'middle' | 'end';
  children: ReactNode;
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fontWeight={700}
      fill={fill}
      textAnchor={anchor}
      style={{ fontFamily: 'var(--font-sans), system-ui, sans-serif' }}
    >
      {children}
    </text>
  );
}

/** A phone of 64 × 116; its screen starts at 6, 12 and measures 52 × 90. */
export function Phone({
  children,
  screen = WHITE,
  ...spot
}: Spot & { screen?: string; children?: ReactNode }) {
  return (
    <g transform={at(spot)}>
      <rect width="64" height="116" rx="11" fill={INK} />
      <rect x="6" y="12" width="52" height="90" rx="3" fill={screen} />
      <circle cx="32" cy="109" r="2.6" fill={GREY} />
      <rect x="25" y="5" width="14" height="3" rx="1.5" fill={GREY} />
      {children}
    </g>
  );
}

/** A tablet lying down, 132 × 92; its screen starts at 9, 9 and measures 114 × 74. */
export function Tablet({ children, ...spot }: Spot & { children?: ReactNode }) {
  return (
    <g transform={at(spot)}>
      <rect width="132" height="92" rx="10" fill={INK} />
      <rect x="9" y="9" width="114" height="74" rx="3" fill={WHITE} />
      {children}
    </g>
  );
}

/** A laptop of 150 × 104; its screen starts at 17, 7 and measures 116 × 74. */
export function Laptop({ ...spot }: Spot) {
  return (
    <g transform={at(spot)}>
      <rect x="10" width="130" height="88" rx="8" fill={INK} />
      <rect x="17" y="7" width="116" height="74" rx="3" fill={WHITE} />
      <path d="M0 90h150l-8 12a5 5 0 0 1-4 2H12a5 5 0 0 1-4-2z" fill={GREY} {...line} />
    </g>
  );
}

export function Cloud({
  fill = GREEN,
  children,
  ...spot
}: Spot & { fill?: string; children?: ReactNode }) {
  return (
    <g transform={at(spot)}>
      <path d="M24 58a19 19 0 0 1-2-38 27 27 0 0 1 51-4 21 21 0 0 1 3 42z" fill={fill} {...line} />
      {children}
    </g>
  );
}

export function Wifi({ color = INK, ...spot }: Spot & { color?: string }) {
  return (
    <g transform={at(spot)} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round">
      <path d="M2 14a32 32 0 0 1 44 0" />
      <path d="M11 24a19 19 0 0 1 26 0" />
      <circle cx="24" cy="34" r="2.4" fill={color} />
    </g>
  );
}

/** Not a real code on purpose: nobody should scan the guide. */
export function Qr({ ...spot }: Spot) {
  const dots = [
    '24 4',
    '30 10',
    '24 16',
    '4 24',
    '12 28',
    '22 24',
    '30 26',
    '36 32',
    '26 36',
    '38 22',
    '20 38',
  ];
  return (
    <g transform={at(spot)}>
      <rect x="-3" y="-3" width="50" height="50" rx="4" fill={WHITE} {...line} strokeWidth={2} />
      {[
        [2, 2],
        [30, 2],
        [2, 30],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <rect width="12" height="12" fill={INK} />
          <rect x="2.5" y="2.5" width="7" height="7" fill={WHITE} />
          <rect x="4.5" y="4.5" width="3" height="3" fill={INK} />
        </g>
      ))}
      {dots.map((dot) => {
        const [x, y] = dot.split(' ');
        return <rect key={dot} x={x} y={y} width="5" height="5" fill={INK} />;
      })}
    </g>
  );
}

/** Head and shoulders, about 76 wide and 96 high. */
export function Person({
  shirt = TEAL,
  skin = 'light',
  hair = INK,
  look = 'short',
  sad = false,
  ...spot
}: Spot & {
  shirt?: string;
  skin?: keyof typeof SKIN;
  hair?: string;
  look?: 'short' | 'bun' | 'chef';
  sad?: boolean;
}) {
  return (
    <g transform={at(spot)}>
      <path d="M4 96c0-24 14-36 34-36s34 12 34 36z" fill={shirt} {...line} />
      {look === 'bun' && <circle cx="38" cy="4" r="9" fill={hair} {...line} />}
      <circle cx="38" cy="36" r="24" fill={SKIN[skin]} {...line} />
      {look === 'chef' ? (
        <path
          d="M20 20v-9a11 11 0 0 1 5-20 14 14 0 0 1 26 0 11 11 0 0 1 5 20v9z"
          fill={WHITE}
          {...line}
        />
      ) : (
        <path d="M14 34c0-16 10-24 24-24s24 8 24 24c-6-2-10-6-13-11-8 6-22 9-35 11z" fill={hair} />
      )}
      <circle cx="30" cy="38" r="2.6" fill={INK} />
      <circle cx="46" cy="38" r="2.6" fill={INK} />
      <path
        d={sad ? 'M31 51q7-6 14 0' : 'M30 46q8 8 16 0'}
        fill="none"
        {...line}
        strokeWidth={2.5}
      />
    </g>
  );
}

export function Arrow({
  d,
  tip,
  turn,
  color = INK,
  dashed = false,
}: {
  /** The line, up to where the head starts. */
  d: string;
  tip: [number, number];
  /** Where the head points, in degrees: 0 is right, 90 is down. */
  turn: number;
  color?: string;
  dashed?: boolean;
}) {
  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={dashed ? '2 9' : undefined}
      />
      <path
        d="M0 0l-14-8v16z"
        fill={color}
        transform={`translate(${tip[0]} ${tip[1]}) rotate(${turn})`}
      />
    </g>
  );
}

export function Badge({ kind, ...spot }: Spot & { kind: 'yes' | 'no' }) {
  return (
    <g transform={at(spot)}>
      <circle r="16" fill={kind === 'yes' ? GREEN : CORAL} {...line} />
      <path
        d={kind === 'yes' ? 'M-7 0l5 6 9-11' : 'M-6-6l12 12M6-6l-12 12'}
        fill="none"
        stroke={WHITE}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

export function Plug({ ...spot }: Spot) {
  return (
    <g transform={at(spot)}>
      <path d="M0 0c0 20 26 8 26 28" fill="none" {...line} />
      <rect x="16" y="28" width="20" height="16" rx="4" fill={YELLOW} {...line} />
      <path d="M21 44v7M31 44v7" {...line} />
    </g>
  );
}

export function CardTerminal({ children, ...spot }: Spot & { children?: ReactNode }) {
  return (
    <g transform={at(spot)}>
      <rect x="14" y="-22" width="34" height="34" rx="3" fill={YELLOW} {...line} />
      <path d="M14-10h34" {...line} strokeWidth={5} />
      <rect width="62" height="98" rx="9" fill={TEAL_DARK} {...line} />
      <rect x="9" y="10" width="44" height="26" rx="3" fill={MINT} {...line} strokeWidth={2} />
      {[48, 62, 76].map((y) =>
        [12, 27, 42].map((x) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="9" height="8" rx="2" fill={WHITE} />
        )),
      )}
      {children}
    </g>
  );
}

/** A slip of paper with lines of text. */
export function Paper({
  w = 66,
  h = 84,
  lines = 4,
  children,
  ...spot
}: Spot & { w?: number; h?: number; lines?: number; children?: ReactNode }) {
  return (
    <g transform={at(spot)}>
      <rect width={w} height={h} rx="5" fill={WHITE} {...line} />
      {Array.from({ length: lines }, (_, index) => (
        <path
          key={index}
          d={`M10 ${h - 12 - (lines - 1 - index) * 12}h${index % 2 ? w - 32 : w - 20}`}
          stroke={GREY}
          strokeWidth="4"
          strokeLinecap="round"
        />
      ))}
      {children}
    </g>
  );
}

export function Plate({ ...spot }: Spot) {
  return (
    <g transform={at(spot)}>
      <ellipse cx="34" cy="26" rx="34" ry="11" fill={WHITE} {...line} />
      <path d="M12 23a22 18 0 0 1 44 0z" fill={CORAL} {...line} />
      <path
        d="M24-6q-5-6 0-11M36-8q-5-6 0-11M47-5q-5-6 0-11"
        fill="none"
        {...line}
        strokeWidth={2.5}
      />
    </g>
  );
}

/** The app's screens in miniature: rows of buttons for the till, tickets for the kitchen. */
export const TillScreen = () => (
  <g>
    <rect x="6" y="12" width="52" height="12" fill={TEAL} />
    {[30, 50, 70].map((y) =>
      [11, 34].map((x) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="19" height="15" rx="3" fill={MINT} />
      )),
    )}
    <rect x="11" y="90" width="42" height="8" rx="3" fill={TEAL} />
  </g>
);

export const KitchenScreen = () => (
  <g>
    <rect x="6" y="12" width="52" height="12" fill={INK} />
    {[29, 65].map((y) => (
      <g key={y}>
        <rect x="11" y={y} width="42" height="31" rx="3" fill={YELLOW} />
        <path d={`M16 ${y + 8}h28M16 ${y + 15}h20`} stroke={INK} strokeWidth="2.5" />
        <rect x="16" y={y + 20} width="32" height="7" rx="2" fill={GREEN} />
      </g>
    ))}
  </g>
);

export const PinBubble = ({ x, y, tail = 24 }: Spot & { tail?: number }) => (
  <g transform={at({ x, y })}>
    <path
      d={`M10 0h52a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8H${tail + 12}l-6 10-6-10H10a8 8 0 0 1-8-8V8a8 8 0 0 1 8-8z`}
      fill={WHITE}
      {...line}
      strokeWidth={2.5}
    />
    {[16, 29, 42, 55].map((cx) => (
      <circle key={cx} cx={cx} cy="16" r="4" fill={INK} />
    ))}
  </g>
);

export type Drawing = (props: { lang: HelpLanguage }) => ReactNode;

export const say = (lang: HelpLanguage, es: string, de: string) => (lang === 'es' ? es : de);

/** A finger that taps; its tip is at 0, 0. */
export function Finger({ ...spot }: Spot) {
  return (
    <g transform={at(spot)}>
      <path
        d="M-7 8a7 7 0 0 1 14 0v24l20 5c8 2 11 8 10 15l-4 26H-4L-22 50c-4-6 4-13 10-8l5 5z"
        fill={SKIN.light}
        {...line}
      />
      <path d="M-15-6l-7-6M0-14v-9M15-6l7-6" fill="none" {...line} stroke={CORAL} />
    </g>
  );
}
