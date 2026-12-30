import type { ReactNode } from 'react';
import type { HelpLanguage } from './manuals';

/**
 * The drawings of the guides (DEC-062, DEC-063), for what no screenshot can show: the devices, the
 * people and the way of an order. Plain SVG in the brand's colours, so they weigh nothing, print
 * well and look the same in the dark theme (every scene brings its own background).
 */
const INK = '#0b0f19';
const TEAL = '#20b8bd';
const TEAL_DARK = '#0e7f83';
const TEAL_SOFT = '#d9f2f3';
const CORAL = '#ff6b5b';
const YELLOW = '#ffcb57';
const MINT = '#b6e6d9';
const SAND = '#f7f4ea';
const GREEN = '#2fa36b';
const GREY = '#cfd8dc';
const WHITE = '#ffffff';
const SKIN = { light: '#f5cda8', tan: '#d39a6d', dark: '#8f5d3e' } as const;

const line = {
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

const at = ({ x, y, s = 1 }: Spot) => `translate(${x} ${y}) scale(${s})`;

function Scene({ bg = TEAL_SOFT, children }: { bg?: string; children: ReactNode }) {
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

function Label({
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
function Phone({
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
function Tablet({ children, ...spot }: Spot & { children?: ReactNode }) {
  return (
    <g transform={at(spot)}>
      <rect width="132" height="92" rx="10" fill={INK} />
      <rect x="9" y="9" width="114" height="74" rx="3" fill={WHITE} />
      {children}
    </g>
  );
}

/** A laptop of 150 × 104; its screen starts at 17, 7 and measures 116 × 74. */
function Laptop({ ...spot }: Spot) {
  return (
    <g transform={at(spot)}>
      <rect x="10" width="130" height="88" rx="8" fill={INK} />
      <rect x="17" y="7" width="116" height="74" rx="3" fill={WHITE} />
      <path d="M0 90h150l-8 12a5 5 0 0 1-4 2H12a5 5 0 0 1-4-2z" fill={GREY} {...line} />
    </g>
  );
}

function Cloud({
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

function Wifi({ color = INK, ...spot }: Spot & { color?: string }) {
  return (
    <g transform={at(spot)} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round">
      <path d="M2 14a32 32 0 0 1 44 0" />
      <path d="M11 24a19 19 0 0 1 26 0" />
      <circle cx="24" cy="34" r="2.4" fill={color} />
    </g>
  );
}

/** Not a real code on purpose: nobody should scan the guide. */
function Qr({ ...spot }: Spot) {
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
function Person({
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

function Arrow({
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

function Badge({ kind, ...spot }: Spot & { kind: 'yes' | 'no' }) {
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

function Plug({ ...spot }: Spot) {
  return (
    <g transform={at(spot)}>
      <path d="M0 0c0 20 26 8 26 28" fill="none" {...line} />
      <rect x="16" y="28" width="20" height="16" rx="4" fill={YELLOW} {...line} />
      <path d="M21 44v7M31 44v7" {...line} />
    </g>
  );
}

function CardTerminal({ children, ...spot }: Spot & { children?: ReactNode }) {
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
function Paper({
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

function Plate({ ...spot }: Spot) {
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
const TillScreen = () => (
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

const KitchenScreen = () => (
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

const PinBubble = ({ x, y, tail = 24 }: Spot & { tail?: number }) => (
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

type Drawing = (props: { lang: HelpLanguage }) => ReactNode;

const say = (lang: HelpLanguage, es: string, de: string) => (lang === 'es' ? es : de);

/** Router and, as a plan B, a phone that shares its connection. */
const Internet: Drawing = ({ lang }) => (
  <Scene>
    <Wifi x={56} y={28} s={1.25} color={TEAL_DARK} />
    <path d="M54 118V84M118 118V84" {...line} />
    <rect x="34" y="112" width="104" height="38" rx="9" fill={WHITE} {...line} />
    <circle cx="54" cy="131" r="5" fill={GREEN} />
    <circle cx="72" cy="131" r="5" fill={GREEN} />
    <Label x={86} y={184}>
      {say(lang, 'Wifi del local', 'WLAN im Lokal')}
    </Label>
    <path
      d="M166 44v128"
      stroke={GREY}
      strokeWidth="3"
      strokeDasharray="4 9"
      strokeLinecap="round"
    />
    <Phone x={206} y={52} s={0.95} screen={YELLOW}>
      <Wifi x={11} y={38} s={0.85} />
    </Phone>
    <Label x={236} y={184}>
      {say(lang, 'Plan B: celular', 'Plan B: Handy')}
    </Label>
    <Label x={236} y={202}>
      {say(lang, 'con datos', 'mit Daten')}
    </Label>
  </Scene>
);

/** One device for the till and one for the kitchen, each with its charger. */
const Devices: Drawing = ({ lang }) => (
  <Scene bg={SAND}>
    <Phone x={48} y={34} s={1.15}>
      <TillScreen />
    </Phone>
    <Plug x={85} y={167} s={0.8} />
    <Label x={86} y={228} size={15}>
      {say(lang, 'Caja', 'Kasse')}
    </Label>
    <Tablet x={156} y={52} s={1.05}>
      {[14, 51, 88].map((x) => (
        <g key={x}>
          <rect x={x} y="16" width="31" height="58" rx="3" fill={YELLOW} />
          <path
            d={`M${x + 5} 26h20M${x + 5} 35h14M${x + 5} 44h18`}
            stroke={INK}
            strokeWidth="2.5"
          />
          <rect x={x + 5} y="58" width="21" height="9" rx="2" fill={GREEN} />
        </g>
      ))}
    </Tablet>
    <Plug x={222} y={149} s={0.8} />
    <Label x={226} y={228} size={15}>
      {say(lang, 'Cocina', 'Küche')}
    </Label>
  </Scene>
);

/** The card terminal works on its own. */
const Terminal: Drawing = ({ lang }) => (
  <Scene>
    <CardTerminal x={50} y={62} s={1.1} />
    <Label x={84} y={202}>
      {say(lang, 'Tarjetas: aparte', 'Karten: separat')}
    </Label>
    <path
      d="M170 44v132"
      stroke={GREY}
      strokeWidth="3"
      strokeDasharray="4 9"
      strokeLinecap="round"
    />
    <Phone x={210} y={48} s={1.05}>
      <TillScreen />
    </Phone>
    <Label x={244} y={202}>
      {say(lang, 'Caja', 'Kasse')}
    </Label>
  </Scene>
);

/** What to have on the table: company data, menu and staff. */
const Papers: Drawing = ({ lang }) => (
  <Scene bg={SAND}>
    <Paper x={22} y={52} w={80} h={104} lines={3}>
      <path d="M22 44V28l18-13 18 13v16z" fill={TEAL} {...line} />
    </Paper>
    <Label x={62} y={184}>
      {say(lang, 'Datos y UID', 'Firma und UID')}
    </Label>
    <Paper x={120} y={40} w={80} h={116} lines={4}>
      <path d="M31 14v28M25 14v9q6 6 12 0v-9M52 42V14q-8 8 0 18" fill="none" {...line} />
    </Paper>
    <Label x={160} y={184}>
      {say(lang, 'Carta', 'Speisekarte')}
    </Label>
    <Paper x={218} y={52} w={80} h={104} lines={3}>
      <Person x={22} y={8} s={0.48} shirt={CORAL} />
    </Paper>
    <Label x={258} y={184}>
      {say(lang, 'Personal', 'Personal')}
    </Label>
  </Scene>
);

/** The whole system on one picture: set up on the computer, work on the phones. */
const Overview: Drawing = ({ lang }) => (
  <Scene>
    <Cloud x={112} y={12} s={1.05} fill={TEAL}>
      <Label x={48} y={46} size={13}>
        Internet
      </Label>
    </Cloud>
    <Laptop x={8} y={98} s={0.7} />
    <rect x="26" y="110" width="68" height="10" fill={TEAL} />
    <path d="M28 130h30M28 140h46" stroke={GREY} strokeWidth="5" strokeLinecap="round" />
    <Label x={60} y={196} size={13}>
      {say(lang, 'Computador:', 'Computer:')}
    </Label>
    <Label x={60} y={213} size={13}>
      {say(lang, 'configurar', 'einrichten')}
    </Label>
    <Phone x={148} y={104} s={0.68}>
      <TillScreen />
    </Phone>
    <Label x={170} y={204} size={13}>
      {say(lang, 'Caja', 'Kasse')}
    </Label>
    <Phone x={244} y={104} s={0.68}>
      <KitchenScreen />
    </Phone>
    <Label x={266} y={204} size={13}>
      {say(lang, 'Cocina', 'Küche')}
    </Label>
    <Arrow d="M68 90Q72 58 96 48" tip={[108, 44]} turn={-18} />
    <Arrow d="M168 80v8" tip={[168, 100]} turn={90} />
    <Arrow d="M216 48Q250 56 260 86" tip={[264, 99]} turn={72} />
  </Scene>
);

/** Android: the camera on the QR of the computer. */
const ScanAndroid: Drawing = ({ lang }) => (
  <Scene bg={SAND}>
    <Laptop x={14} y={44} s={1.1} />
    <Qr x={66} y={60} s={1.35} />
    <path d="M196 88L128 62M196 120l-68 4" stroke={CORAL} strokeWidth="3" strokeDasharray="5 7" />
    <Phone x={200} y={56} s={1.15} screen={TEAL_SOFT}>
      <path d="M14 40v-9h9M50 40v-9h-9M14 66v9h9M50 66v9h-9" fill="none" {...line} />
      <Qr x={22} y={43} s={0.45} />
      <rect x="10" y="84" width="44" height="13" rx="5" fill={TEAL} />
    </Phone>
    <Label x={237} y={212}>
      Android
    </Label>
    <Label x={96} y={190}>
      {say(lang, 'Cámara al QR', 'Kamera auf den QR')}
    </Label>
  </Scene>
);

/** iPhone, first: Safari, share, add to the Home Screen. */
const IphoneShare: Drawing = ({ lang }) => (
  <Scene>
    <Phone x={28} y={30} s={1.45}>
      <rect x="10" y="17" width="44" height="11" rx="5" fill={TEAL_SOFT} />
      <text
        x="32"
        y="25"
        fontFamily="inherit"
        fontSize="7"
        fontWeight="700"
        textAnchor="middle"
        fill={INK}
      >
        …/pos
      </text>
      <rect x="6" y="84" width="52" height="18" fill={TEAL_SOFT} />
      <g {...line} strokeWidth={2} fill="none">
        <path d="M27 90h-2v9h14v-9h-2M32 96V85M28.5 88l3.5-3.5 3.5 3.5" />
      </g>
      <circle cx="32" cy="92" r="11.5" fill="none" stroke={CORAL} strokeWidth="2.5" />
    </Phone>
    <Label x={74} y={222}>
      Safari
    </Label>
    <Arrow d="M134 118h16" tip={[168, 118]} turn={0} />
    <rect x="180" y="58" width="124" height="116" rx="12" fill={WHITE} {...line} />
    <path d="M196 84h64M196 104h48" stroke={GREY} strokeWidth="6" strokeLinecap="round" />
    <rect x="188" y="120" width="108" height="42" rx="8" fill={YELLOW} {...line} />
    <rect x="195" y="131" width="20" height="20" rx="5" fill="none" {...line} strokeWidth={2.5} />
    <path d="M205 136v10M200 141h10" {...line} strokeWidth={2.5} />
    <Label x={221} y={139} size={11} anchor="start">
      {say(lang, 'Agregar', 'Zum Home-')}
    </Label>
    <Label x={221} y={153} size={11} anchor="start">
      {say(lang, 'a inicio', 'Bildschirm')}
    </Label>
  </Scene>
);

/** iPhone, second: always through the new icon. */
const IphoneIcon: Drawing = ({ lang }) => (
  <Scene bg={SAND}>
    <Phone x={72} y={14} s={1.75} screen={TEAL_SOFT}>
      {[18, 36, 72].map((y) =>
        [11, 27, 43].map((x) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="10" height="10" rx="3" fill={GREY} />
        )),
      )}
      <rect x="22" y="50" width="20" height="17" rx="5" fill={TEAL} {...line} strokeWidth={1.5} />
      <text x="32" y="63" fontSize="12" fontWeight="800" textAnchor="middle" fill={INK}>
        Z
      </text>
    </Phone>
    <Arrow d="M234 164Q200 156 168 130" tip={[154, 118]} turn={-140} color={CORAL} />
    <Label x={250} y={190}>
      {say(lang, 'Ábrala aquí', 'Hier öffnen')}
    </Label>
  </Scene>
);

/** On an iPhone the QR opens Safari, not the app. */
const IphoneNoQr: Drawing = ({ lang }) => (
  <Scene>
    <Qr x={34} y={78} s={1.7} />
    <Arrow d="M130 116h22" tip={[170, 116]} turn={0} color={GREY} />
    <Phone x={196} y={40} s={1.25} screen={TEAL_SOFT} />
    <Badge x={148} y={62} kind="no" s={1.4} />
    <Label x={236} y={210}>
      iPhone / iPad
    </Label>
    <Label x={74} y={190}>
      {say(lang, 'No escanear', 'Nicht scannen')}
    </Label>
  </Scene>
);

/** Everyone has a PIN of their own. */
const Pins: Drawing = ({ lang }) => (
  <Scene bg={SAND}>
    {(
      [
        [18, TEAL, 'light', 'short', say(lang, 'Gerencia', 'Leitung')],
        [122, CORAL, 'tan', 'bun', say(lang, 'Servicio', 'Service')],
        [226, WHITE, 'dark', 'chef', say(lang, 'Cocina', 'Küche')],
      ] as const
    ).map(([x, shirt, skin, look, name]) => (
      <g key={x}>
        <PinBubble x={x + 2} y={22} />
        <Person
          x={x}
          y={92}
          shirt={shirt}
          skin={skin}
          look={look}
          hair={look === 'bun' ? '#6b3f22' : INK}
        />
        <Label x={x + 38} y={212}>
          {name}
        </Label>
      </g>
    ))}
  </Scene>
);

/** The kitchen's phone: on a stand, plugged in, screen on. */
const KitchenStand: Drawing = ({ lang }) => (
  <Scene bg={SAND}>
    <path d="M-400 176H720v900H-400z" fill={MINT} />
    <path d="M-400 176H720" {...line} />
    <path d="M96 176l14-34h70l14 34z" fill={GREY} {...line} />
    <Phone x={104} y={24} s={1.25}>
      <KitchenScreen />
    </Phone>
    <path d="M184 150c40 0 20 50 70 40" fill="none" {...line} />
    <rect x="252" y="176" width="34" height="28" rx="6" fill={YELLOW} {...line} />
    <path d="M286 184h9M286 196h9" {...line} />
    <Person x={14} y={82} look="chef" shirt={WHITE} skin="dark" />
    <Wifi x={222} y={44} color={GREEN} s={1.1} />
    <Label x={160} y={226}>
      {say(lang, 'Enchufado y siempre encendido', 'Am Strom und immer an')}
    </Label>
  </Scene>
);

/** The way of an order: waiter, internet, kitchen, table. */
const OrderWay: Drawing = ({ lang }) => (
  <Scene>
    <Person x={8} y={18} s={0.82} shirt={CORAL} skin="tan" look="bun" hair="#6b3f22" />
    <Phone x={66} y={44} s={0.48}>
      <TillScreen />
    </Phone>
    <Label x={52} y={118} size={13}>
      {say(lang, '1. Pedir', '1. Bestellen')}
    </Label>
    <Arrow d="M108 58h12" tip={[136, 58]} turn={0} />
    <Cloud x={138} y={30} s={0.72} />
    <Arrow d="M212 58h10" tip={[238, 58]} turn={0} />
    <Phone x={252} y={14} s={0.8}>
      <KitchenScreen />
    </Phone>
    <Label x={270} y={126} size={13}>
      {say(lang, '2. Cocinar', '2. Kochen')}
    </Label>
    <Arrow d="M270 138q-2 34-34 40" tip={[222, 180]} turn={176} />
    <ellipse cx="160" cy="194" rx="58" ry="18" fill={YELLOW} {...line} />
    <Plate x={126} y={158} />
    <Label x={160} y={232} size={13}>
      {say(lang, '3. Servir', '3. Servieren')}
    </Label>
    <Arrow d="M94 188q-24-2-36-18" tip={[51, 157]} turn={-122} dashed />
    <Label x={44} y={146} size={13}>
      {say(lang, '4. Cobrar', '4. Kassieren')}
    </Label>
  </Scene>
);

/** Card: first on the terminal, then «Card» on the till. */
const PayCard: Drawing = ({ lang }) => (
  <Scene bg={SAND}>
    <CardTerminal x={46} y={52} s={1.15}>
      <Badge x={31} y={23} s={0.6} kind="yes" />
    </CardTerminal>
    <Label x={82} y={196}>
      {say(lang, '1. Terminal', '1. Terminal')}
    </Label>
    <Arrow d="M136 106h24" tip={[178, 106]} turn={0} />
    <Phone x={200} y={36} s={1.2}>
      <rect x="6" y="12" width="52" height="12" fill={TEAL} />
      <rect x="11" y="32" width="42" height="18" rx="4" fill={GREY} />
      <rect x="11" y="56" width="42" height="18" rx="4" fill={YELLOW} {...line} strokeWidth={2} />
      <rect x="17" y="62" width="14" height="7" rx="1.5" fill={INK} />
      <rect x="11" y="84" width="42" height="12" rx="4" fill={TEAL} />
    </Phone>
    <Label x={238} y={196}>
      {say(lang, '2. «Tarjeta»', '2. «Karte»')}
    </Label>
  </Scene>
);

/** The change to begin with, counted by notes and coins. */
const CashCount: Drawing = ({ lang }) => (
  <Scene>
    {(
      [
        [30, 32, MINT, '100'],
        [52, 56, YELLOW, '20'],
        [76, 80, CORAL, '10'],
      ] as const
    ).map(([x, y, fill, value]) => (
      <g key={value} transform={`translate(${x} ${y})`}>
        <rect width="118" height="58" rx="6" fill={fill} {...line} />
        <circle cx="59" cy="29" r="15" fill={WHITE} opacity="0.55" />
        <Label x={18} y={20} size={13}>
          {value}
        </Label>
      </g>
    ))}
    {(
      [
        [232, 72, 24, '5'],
        [272, 104, 19, '2'],
        [234, 124, 16, '1'],
      ] as const
    ).map(([cx, cy, r, value]) => (
      <g key={value}>
        <circle cx={cx} cy={cy} r={r} fill={GREY} {...line} />
        <Label x={cx} y={cy + 5}>
          {value}
        </Label>
      </g>
    ))}
    <path d="M38 158h244v44a8 8 0 0 1-8 8H46a8 8 0 0 1-8-8z" fill={TEAL_DARK} {...line} />
    <Label x={160} y={191} fill={WHITE} size={15}>
      {say(lang, 'Fondo de cambio', 'Wechselgeld')}
    </Label>
  </Scene>
);

/** The two colours of the cloud. */
const CloudColours: Drawing = ({ lang }) => (
  <Scene bg={SAND}>
    <Cloud x={24} y={52} s={1.2}>
      <path
        d="M34 38l10 10 18-22"
        fill="none"
        stroke={WHITE}
        strokeWidth="6"
        strokeLinecap="round"
      />
    </Cloud>
    <Label x={82} y={158} size={16}>
      {say(lang, 'Verde', 'Grün')}
    </Label>
    <Label x={82} y={180} size={13}>
      {say(lang, 'Todo bien', 'Alles gut')}
    </Label>
    <path
      d="M160 48v140"
      stroke={GREY}
      strokeWidth="3"
      strokeDasharray="4 9"
      strokeLinecap="round"
    />
    <Cloud x={182} y={52} s={1.2} fill={YELLOW}>
      <path d="M36 44l24-24" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    </Cloud>
    <circle cx="282" cy="58" r="16" fill={CORAL} {...line} />
    <Label x={282} y={64} size={16}>
      3
    </Label>
    <Label x={240} y={158} size={16}>
      {say(lang, 'Amarilla', 'Gelb')}
    </Label>
    <Label x={240} y={180} size={13}>
      {say(lang, 'Sin internet', 'Kein Internet')}
    </Label>
    <Label x={240} y={198} size={13}>
      {say(lang, '3 por enviar', '3 warten')}
    </Label>
  </Scene>
);

/** Without internet the waiter takes the order to the kitchen. */
const CarryTicket: Drawing = ({ lang }) => (
  <Scene>
    <Person x={22} y={76} s={1.15} shirt={CORAL} skin="tan" look="bun" hair="#6b3f22" />
    <g transform="rotate(8 126 110)">
      <Paper x={108} y={86} w={44} h={56} lines={3} />
    </g>
    <Arrow d="M160 122h34" tip={[212, 122]} turn={0} />
    <Person x={222} y={76} s={1.15} shirt={WHITE} skin="dark" look="chef" />
    <Cloud x={122} y={14} s={0.8} fill={YELLOW}>
      <path d="M36 44l24-24" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    </Cloud>
    <Label x={160} y={218}>
      {say(lang, 'La comanda va en la mano', 'Der Bon geht von Hand')}
    </Label>
  </Scene>
);

/** The way back online: a phone's hotspot. */
const Hotspot: Drawing = ({ lang }) => (
  <Scene bg={SAND}>
    <Phone x={30} y={48} s={1.15} screen={YELLOW}>
      <Wifi x={8} y={38} />
    </Phone>
    <Label x={67} y={206}>
      {say(lang, 'Celular con datos', 'Handy mit Daten')}
    </Label>
    <g fill="none" stroke={TEAL_DARK} strokeWidth="5" strokeLinecap="round">
      <path d="M126 92a26 26 0 0 1 0 40M142 78a46 46 0 0 1 0 68M158 64a66 66 0 0 1 0 96" />
    </g>
    <Phone x={204} y={48} s={1.15}>
      <TillScreen />
    </Phone>
    <Badge x={280} y={56} kind="yes" />
    <Label x={241} y={206}>
      {say(lang, 'Caja en línea', 'Kasse online')}
    </Label>
  </Scene>
);

/** What must never be deleted while something is waiting. */
const NeverDelete: Drawing = ({ lang }) => (
  <Scene bg={SAND}>
    <Phone x={48} y={40} s={1.25}>
      <TillScreen />
    </Phone>
    <circle cx="126" cy="48" r="15" fill={YELLOW} {...line} />
    <Label x={126} y={54} size={16}>
      3
    </Label>
    <Arrow d="M142 116h20" tip={[180, 116]} turn={0} color={GREY} />
    <g transform="translate(198 72)">
      <path d="M8 18h64l-6 78a6 6 0 0 1-6 5H20a6 6 0 0 1-6-5z" fill={GREY} {...line} />
      <path d="M0 18h80M28 18V8h24v10M30 36l3 46M50 36l-3 46" fill="none" {...line} />
    </g>
    <path d="M194 66l88 112M282 66l-88 112" stroke={CORAL} strokeWidth="8" strokeLinecap="round" />
    <Label x={160} y={218}>
      {say(lang, 'No borrar ni desinstalar', 'Nicht löschen')}
    </Label>
  </Scene>
);

/** The end of the day: charging. */
const GoodNight: Drawing = ({ lang }) => (
  <Scene bg="#23304a">
    <path d="M282 18a28 28 0 1 0 24 40 24 24 0 0 1-24-40z" fill={YELLOW} />
    {['60 44', '120 28', '196 56', '34 92', '256 110'].map((spot) => {
      const [cx, cy] = spot.split(' ');
      return <circle key={spot} cx={cx} cy={cy} r="2.6" fill={WHITE} />;
    })}
    <path d="M-400 180H720v900H-400z" fill={TEAL_DARK} />
    {[72, 178].map((x) => (
      <g key={x}>
        <Phone x={x} y={62} screen={INK}>
          <rect
            x="18"
            y="44"
            width="26"
            height="14"
            rx="3"
            fill="none"
            stroke={GREEN}
            strokeWidth="3"
          />
          <rect x="21" y="47" width="16" height="8" fill={GREEN} />
        </Phone>
        <path d={`M${x + 32} 178v14h30`} fill="none" stroke={WHITE} strokeWidth="3" />
      </g>
    ))}
    <Label x={160} y={222} fill={WHITE}>
      {say(lang, 'Todo cargando', 'Alles am Strom')}
    </Label>
  </Scene>
);

/** The menu can be sent to be loaded in one go. */
const SendMenu: Drawing = ({ lang }) => (
  <Scene>
    <Paper x={34} y={52} w={78} h={108} lines={5}>
      <rect x="10" y="12" width="40" height="16" rx="4" fill={GREEN} />
      <text x="30" y="24" fontSize="11" fontWeight="800" textAnchor="middle" fill={WHITE}>
        Excel
      </text>
    </Paper>
    <Arrow d="M126 106h34" tip={[178, 106]} turn={0} />
    <Person x={190} y={52} s={1.2} shirt={TEAL} />
    <Label x={236} y={192}>
      DINOLABS
    </Label>
    <Label x={74} y={192}>
      {say(lang, '¿Carta grande?', 'Grosse Karte?')}
    </Label>
  </Scene>
);

/** A finger that taps; its tip is at 0, 0. */
function Finger({ ...spot }: Spot) {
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

/** A waiter with the till in the hand. */
const TakeOrder: Drawing = () => (
  <Scene>
    <Person x={36} y={70} s={1.6} shirt={CORAL} skin="tan" look="bun" hair="#6b3f22" />
    <Phone x={188} y={44} s={1.4}>
      <TillScreen />
    </Phone>
    <Finger x={228} y={138} s={0.9} />
  </Scene>
);

const Cook: Drawing = () => (
  <Scene bg={SAND}>
    <Person x={36} y={64} s={1.6} shirt={WHITE} skin="dark" look="chef" />
    <path d="M182 122h92v36a22 22 0 0 1-22 22h-48a22 22 0 0 1-22-22z" fill={TEAL} {...line} />
    <path d="M176 122h104M182 140h-16M274 140h16" {...line} strokeWidth={5} />
    <path
      d="M206 106q-9-11 0-21M228 100q-9-11 0-21M250 106q-9-11 0-21"
      fill="none"
      {...line}
      strokeWidth={4}
    />
    <path d="M212 206q-10-12 2-22 2 8 8 4 0-8 8-12 0 8 8 14t0 16z" fill={CORAL} {...line} />
  </Scene>
);

/** The plate on its way to the table. */
const Serve: Drawing = () => (
  <Scene>
    <Person x={24} y={70} s={1.6} shirt={CORAL} skin="tan" look="bun" hair="#6b3f22" />
    <Plate x={168} y={72} s={1.15} />
    <ellipse cx="236" cy="172" rx="72" ry="20" fill={YELLOW} {...line} />
    <path d="M236 192v40" {...line} strokeWidth={8} />
    <Arrow d="M207 114q4 14 12 20" tip={[230, 148]} turn={52} color={CORAL} />
  </Scene>
);

const PayCash: Drawing = () => (
  <Scene>
    <g transform="rotate(-8 100 90)">
      <rect x="38" y="50" width="130" height="66" rx="7" fill={MINT} {...line} />
      <circle cx="103" cy="83" r="18" fill={WHITE} opacity="0.6" />
      <Label x={60} y={74} size={17}>
        100
      </Label>
    </g>
    <g transform="rotate(5 130 130)">
      <rect x="60" y="102" width="130" height="66" rx="7" fill={YELLOW} {...line} />
      <circle cx="125" cy="135" r="18" fill={WHITE} opacity="0.6" />
      <Label x={80} y={126} size={17}>
        20
      </Label>
    </g>
    {(
      [
        [226, 92, 27, '5'],
        [264, 138, 22, '2'],
        [214, 158, 19, '1'],
      ] as const
    ).map(([cx, cy, r, value]) => (
      <g key={value}>
        <circle cx={cx} cy={cy} r={r} fill={GREY} {...line} />
        <Label x={cx} y={cy + 6} size={17}>
          {value}
        </Label>
      </g>
    ))}
  </Scene>
);

/** The card terminal, paid. */
const CardPaid: Drawing = () => (
  <Scene>
    <CardTerminal x={106} y={62} s={1.65}>
      <Badge x={31} y={23} s={0.68} kind="yes" />
    </CardTerminal>
  </Scene>
);

const Dish: Drawing = () => (
  <Scene bg={SAND}>
    <Plate x={75} y={106} s={2.5} />
  </Scene>
);

const NoDish: Drawing = () => (
  <Scene bg={SAND}>
    <Plate x={62} y={106} s={2.4} />
    <Badge x={246} y={76} s={2.2} kind="no" />
  </Scene>
);

const NoPhone: Drawing = () => (
  <Scene bg={SAND}>
    <Phone x={92} y={32} s={1.55} screen={GREY}>
      <Label x={32} y={74} size={44}>
        ?
      </Label>
    </Phone>
    <Badge x={222} y={66} s={2.2} kind="no" />
  </Scene>
);

/** Someone from DINOLABS with a headset. */
const AskHelp: Drawing = () => (
  <Scene>
    <Person x={92} y={58} s={1.8} shirt={TEAL} />
    <path d="M114 122a48 48 0 0 1 94 0" fill="none" {...line} strokeWidth={7} />
    <rect x="104" y="112" width="18" height="34" rx="8" fill={CORAL} {...line} />
    <rect x="200" y="112" width="18" height="34" rx="8" fill={CORAL} {...line} />
    <path d="M209 146q0 18-28 20" fill="none" {...line} strokeWidth={4} />
    <circle cx="178" cy="166" r="6" fill={INK} />
  </Scene>
);

/** The computer with its e-mail and password. */
const SignIn: Drawing = () => (
  <Scene>
    <Laptop x={40} y={34} s={1.6} />
    <rect x="84" y="62" width="152" height="24" rx="5" fill={TEAL_SOFT} {...line} strokeWidth={2} />
    <path d="M94 74h70" stroke={GREY} strokeWidth="6" strokeLinecap="round" />
    <rect x="84" y="96" width="152" height="24" rx="5" fill={TEAL_SOFT} {...line} strokeWidth={2} />
    {[98, 112, 126, 140, 154].map((cx) => (
      <circle key={cx} cx={cx} cy="108" r="4.5" fill={INK} />
    ))}
    <rect x="84" y="130" width="152" height="26" rx="6" fill={TEAL} {...line} strokeWidth={2} />
    <Finger x={196} y={150} s={0.95} />
  </Scene>
);

const TableDrawing: Drawing = () => (
  <Scene bg={SAND}>
    {[
      [128, 26],
      [128, 178],
    ].map(([x, y]) => (
      <rect key={y} x={x} y={y} width="64" height="34" rx="12" fill={TEAL} {...line} />
    ))}
    {[62, 224].map((x) => (
      <rect key={x} x={x} y="86" width="34" height="64" rx="12" fill={TEAL} {...line} />
    ))}
    <rect x="88" y="52" width="144" height="134" rx="20" fill={YELLOW} {...line} />
    <Label x={160} y={142} size={62}>
      3
    </Label>
  </Scene>
);

/** Boxes of the menu: food, drinks, desserts. */
const Groups: Drawing = () => (
  <Scene>
    <rect x="28" y="66" width="80" height="108" rx="12" fill={WHITE} {...line} />
    <Plate x={40} y={114} s={0.85} />
    <rect x="120" y="66" width="80" height="108" rx="12" fill={YELLOW} {...line} />
    <path d="M142 92h36l-5 58h-26z" fill={WHITE} {...line} />
    <path d="M145 116h30l-3 34h-24z" fill={TEAL} {...line} />
    <path d="M164 92l8-18" {...line} stroke={CORAL} strokeWidth={5} />
    <rect x="212" y="66" width="80" height="108" rx="12" fill={MINT} {...line} />
    <path d="M236 120h32l-16 38z" fill={SKIN.tan} {...line} />
    <circle cx="252" cy="106" r="18" fill={CORAL} {...line} />
  </Scene>
);

const TillDevice: Drawing = () => (
  <Scene>
    <Phone x={104} y={20} s={1.72}>
      <TillScreen />
    </Phone>
  </Scene>
);

/** The camera found the code: the link to tap. */
const TapLink: Drawing = () => (
  <Scene bg={SAND}>
    <Phone x={94} y={6} s={1.85} screen={TEAL_SOFT}>
      <Qr x={14} y={20} s={0.8} />
      <rect x="9" y="70" width="46" height="18" rx="6" fill={YELLOW} {...line} strokeWidth={1.8} />
      <path d="M16 79h24" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    </Phone>
    <Finger x={186} y={160} s={1.05} />
  </Scene>
);

/** The restaurant with its door open. */
const Shop: Drawing = () => (
  <Scene>
    <path d="M-400 206H720v900H-400z" fill={MINT} />
    <rect x="66" y="84" width="188" height="122" fill={WHITE} {...line} />
    <rect x="82" y="118" width="76" height="54" rx="4" fill={YELLOW} {...line} />
    <path d="M180 206v-88h52v88z" fill={INK} />
    <path d="M180 118l-22 12v88l22-12z" fill={CORAL} {...line} />
    {[0, 1, 2, 3, 4].map((index) => (
      <path
        key={index}
        d={`M${56 + index * 41.6} 54h41.6v36a20.8 14 0 0 1-41.6 0z`}
        fill={index % 2 ? WHITE : TEAL}
        {...line}
      />
    ))}
  </Scene>
);

/** The computer with its menu on the left and the place on it. */
const Where: Drawing = () => (
  <Scene bg={MINT}>
    <Laptop x={40} y={34} s={1.6} />
    <rect x="70" y="48" width="58" height="114" fill={INK} />
    {[62, 82, 122, 142].map((y) => (
      <path key={y} d={`M80 ${y}h38`} stroke={GREY} strokeWidth="7" strokeLinecap="round" />
    ))}
    <rect x="70" y="92" width="58" height="20" fill={CORAL} />
    <path d="M80 102h38" stroke={WHITE} strokeWidth="7" strokeLinecap="round" />
    <path
      d="M190 146c-24-30-32-42-32-56a32 32 0 0 1 64 0c0 14-8 26-32 56z"
      fill={YELLOW}
      {...line}
    />
    <circle cx="190" cy="90" r="12" fill={WHITE} {...line} />
  </Scene>
);

/** Paint and a logo: the restaurant's own look. */
const Brand: Drawing = () => (
  <Scene bg={SAND}>
    <path
      d="M112 44c-50 0-84 34-84 76s34 74 76 74c16 0 20-10 16-22s2-24 18-24h26c22 0 34-14 34-34 0-42-38-70-86-70z"
      fill={WHITE}
      {...line}
    />
    {(
      [
        [70, 104, CORAL],
        [98, 76, YELLOW],
        [138, 76, TEAL],
        [168, 104, GREEN],
      ] as const
    ).map(([cx, cy, fill]) => (
      <circle key={fill} cx={cx} cy={cy} r="13" fill={fill} {...line} />
    ))}
    <rect x="196" y="128" width="96" height="76" rx="14" fill={TEAL} {...line} />
    <Label x={244} y={178} size={32} fill={WHITE}>
      Logo
    </Label>
  </Scene>
);

const Problem: Drawing = () => (
  <Scene bg={SAND}>
    <Person x={34} y={64} s={1.6} shirt={TEAL} sad />
    <Cloud x={178} y={48} s={1.25} fill={YELLOW}>
      <path d="M36 44l24-24" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    </Cloud>
    <Label x={236} y={186} size={52} fill={CORAL}>
      ?
    </Label>
  </Scene>
);

const Done: Drawing = () => (
  <Scene bg={MINT}>
    {(
      [
        [52, 60, CORAL],
        [84, 176, YELLOW],
        [262, 52, TEAL],
        [282, 150, CORAL],
        [38, 128, TEAL_DARK],
        [236, 200, YELLOW],
      ] as const
    ).map(([cx, cy, fill]) => (
      <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="9" fill={fill} {...line} />
    ))}
    <Badge x={160} y={120} s={4.4} kind="yes" />
  </Scene>
);

export const DRAWINGS = {
  internet: Internet,
  devices: Devices,
  terminal: Terminal,
  papers: Papers,
  overview: Overview,
  'scan-android': ScanAndroid,
  'iphone-share': IphoneShare,
  'iphone-icon': IphoneIcon,
  'iphone-no-qr': IphoneNoQr,
  pins: Pins,
  'kitchen-stand': KitchenStand,
  'order-way': OrderWay,
  'pay-card': PayCard,
  'cash-count': CashCount,
  'cloud-colours': CloudColours,
  'carry-ticket': CarryTicket,
  hotspot: Hotspot,
  'never-delete': NeverDelete,
  'good-night': GoodNight,
  'send-menu': SendMenu,
  'take-order': TakeOrder,
  cook: Cook,
  serve: Serve,
  'pay-cash': PayCash,
  'card-terminal': CardPaid,
  dish: Dish,
  'no-dish': NoDish,
  'no-phone': NoPhone,
  'ask-help': AskHelp,
  'sign-in': SignIn,
  table: TableDrawing,
  groups: Groups,
  'till-device': TillDevice,
  'tap-link': TapLink,
  shop: Shop,
  where: Where,
  brand: Brand,
  problem: Problem,
  done: Done,
} satisfies Record<string, Drawing>;

export type DrawingId = keyof typeof DRAWINGS;
