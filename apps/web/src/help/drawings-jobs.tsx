import {
  Arrow,
  Badge,
  CORAL,
  type Drawing,
  Finger,
  GREEN,
  GREY,
  INK,
  Label,
  line,
  MINT,
  Paper,
  Person,
  Phone,
  PinBubble,
  Plate,
  SAND,
  Scene,
  SKIN,
  TEAL,
  TEAL_DARK,
  TEAL_SOFT,
  WHITE,
  YELLOW,
} from './drawing-kit';

/** The drawings of the guide of each job (DEC-065): the backoffice, the till, the service, the kitchen. */

/** An arrow that turns back: something is undone or given back. */
const Back = ({
  x,
  y,
  s = 1,
  color = CORAL,
}: {
  x: number;
  y: number;
  s?: number;
  color?: string;
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
    <path d="M-24-9A26 26 0 1 1-5 26" fill="none" stroke={INK} strokeWidth="18" />
    <path d="M-39-14l28 10-20 16z" fill={INK} stroke={INK} strokeWidth="10" />
    <path d="M-24-9A26 26 0 1 1-5 26" fill="none" stroke={color} strokeWidth="10" />
    <path d="M-39-14l28 10-20 16z" fill={color} stroke={color} strokeWidth="2" />
  </g>
);

const Note = ({
  x,
  y,
  turn = 0,
  value,
  fill = MINT,
}: {
  x: number;
  y: number;
  turn?: number;
  value: string;
  fill?: string;
}) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <rect width="130" height="66" rx="7" fill={fill} {...line} />
    <circle cx="65" cy="33" r="18" fill={WHITE} opacity="0.6" />
    <Label x={24} y={24} size={17}>
      {value}
    </Label>
  </g>
);

/** A phone that asks for the PIN. */
const EnterPin: Drawing = () => (
  <Scene>
    <Phone x={104} y={14} s={1.75}>
      {[17, 27, 37, 47].map((cx) => (
        <circle key={cx} cx={cx} cy="26" r="3.6" fill={TEAL_DARK} />
      ))}
      {[38, 53, 68].map((y) =>
        [12, 26, 40].map((x) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="12" height="12" rx="3" fill={MINT} />
        )),
      )}
      <rect x="12" y="86" width="40" height="11" rx="3" fill={TEAL} />
    </Phone>
    <Finger x={180} y={176} s={0.75} />
  </Scene>
);

/** A cone, as at a driving school: here nothing counts. */
const Practice: Drawing = () => (
  <Scene bg={SAND}>
    <Phone x={48} y={30} s={1.5} screen={WHITE}>
      <rect x="6" y="12" width="52" height="14" fill={YELLOW} />
      {[34, 56, 78].map((y) => (
        <rect key={y} x="12" y={y} width="40" height="16" rx="3" fill={MINT} />
      ))}
    </Phone>
    <path d="M214 60h22l34 118h-90z" fill={CORAL} {...line} />
    <path d="M204 96h42l9 32h-60z" fill={WHITE} {...line} />
    <rect x="164" y="178" width="122" height="20" rx="6" fill={CORAL} {...line} />
  </Scene>
);

/** A price tag with the old price crossed out. */
const Price: Drawing = () => (
  <Scene bg={SAND}>
    <g transform="rotate(-8 160 120)">
      <path
        d="M52 120l48-60h164a14 14 0 0 1 14 14v92a14 14 0 0 1-14 14H100z"
        fill={YELLOW}
        {...line}
      />
      <circle cx="98" cy="120" r="10" fill={WHITE} {...line} />
      <Label x={190} y={106} size={30} fill={TEAL_DARK}>
        20.–
      </Label>
      <path d="M150 98h80" stroke={CORAL} strokeWidth="6" strokeLinecap="round" />
      <Label x={190} y={158} size={44}>
        22.–
      </Label>
    </g>
  </Scene>
);

/** A dish and its sauces to choose from. */
const Extras: Drawing = () => (
  <Scene>
    <Plate x={30} y={96} s={1.9} />
    <circle cx="190" cy="126" r="19" fill={GREEN} {...line} />
    <path d="M190 116v20M180 126h20" stroke={WHITE} strokeWidth="5" strokeLinecap="round" />
    {(
      [
        [58, CORAL],
        [112, YELLOW],
        [166, TEAL_DARK],
      ] as const
    ).map(([y, fill]) => (
      <g key={y}>
        <path d={`M226 ${y}h62a31 28 0 0 1-62 0z`} fill={WHITE} {...line} />
        <ellipse cx="257" cy={y} rx="31" ry="8" fill={fill} {...line} />
      </g>
    ))}
  </Scene>
);

/** The plan of the room: a table finds its place. */
const Room: Drawing = () => (
  <Scene bg={SAND}>
    <rect x="30" y="28" width="260" height="184" rx="10" fill={WHITE} {...line} />
    <path d="M130 212h60" stroke={SAND} strokeWidth="7" />
    {(
      [
        [56, 52, '1'],
        [56, 134, '2'],
      ] as const
    ).map(([x, y, name]) => (
      <g key={name}>
        <rect x={x} y={y} width="54" height="54" rx="10" fill={TEAL} {...line} />
        <Label x={x + 27} y={y + 36} size={26} fill={WHITE}>
          {name}
        </Label>
      </g>
    ))}
    <rect
      x="136"
      y="52"
      width="54"
      height="54"
      rx="10"
      fill="none"
      {...line}
      stroke={GREY}
      strokeDasharray="6 9"
    />
    <Arrow d="M196 84q26 4 32 28" tip={[232, 130]} turn={74} color={CORAL} />
    <rect x="206" y="134" width="54" height="54" rx="10" fill={YELLOW} {...line} />
    <Label x={233} y={170} size={26}>
      3
    </Label>
  </Scene>
);

/** Someone gets a new PIN. */
const NewPin: Drawing = () => (
  <Scene>
    <Person x={30} y={78} s={1.5} shirt={YELLOW} skin="tan" look="bun" hair="#6b3f22" />
    <g transform="translate(150 34) scale(1.8)">
      <PinBubble x={0} y={0} tail={8} />
    </g>
    <Back x={256} y={172} s={1.1} color={TEAL} />
  </Scene>
);

/** Someone walks out of the door. */
const Leaves: Drawing = () => (
  <Scene bg={SAND}>
    <rect x="186" y="34" width="100" height="172" rx="4" fill={INK} />
    <path d="M186 34l-34 18v172l34-18z" fill={CORAL} {...line} />
    <circle cx="162" cy="134" r="5" fill={INK} />
    <Person x={16} y={92} s={1.2} shirt={TEAL} />
    <Arrow d="M204 122h42" tip={[266, 122]} turn={0} color={YELLOW} />
  </Scene>
);

const Hours: Drawing = () => (
  <Scene>
    <circle cx="160" cy="120" r="88" fill={WHITE} {...line} strokeWidth={7} />
    {Array.from({ length: 12 }, (_, hour) => (
      <path
        key={hour}
        d="M160 44v12"
        stroke={hour % 3 === 0 ? INK : GREY}
        strokeWidth="6"
        strokeLinecap="round"
        transform={`rotate(${hour * 30} 160 120)`}
      />
    ))}
    <path d="M160 120V70M160 120l34 22" {...line} strokeWidth={8} />
    <circle cx="160" cy="120" r="9" fill={CORAL} {...line} />
  </Scene>
);

/** Bars that grow, with their coin. */
const Sales: Drawing = () => (
  <Scene>
    <rect x="34" y="26" width="252" height="188" rx="12" fill={WHITE} {...line} />
    {(
      [
        [60, 54, MINT],
        [112, 84, TEAL],
        [164, 68, MINT],
        [216, 126, CORAL],
      ] as const
    ).map(([x, high, fill]) => (
      <rect key={x} x={x} y={190 - high} width="38" height={high} rx="5" fill={fill} {...line} />
    ))}
    <path d="M48 191h224" {...line} />
    <circle cx="86" cy="76" r="26" fill={YELLOW} {...line} />
    <Label x={86} y={83} size={18}>
      CHF
    </Label>
  </Scene>
);

/** A day of the calendar, closed. */
const DayBook: Drawing = () => (
  <Scene bg={SAND}>
    <rect x="70" y="44" width="150" height="160" rx="14" fill={WHITE} {...line} />
    <path d="M70 88V58a14 14 0 0 1 14-14h122a14 14 0 0 1 14 14v30z" fill={TEAL} {...line} />
    <path d="M108 32v24M182 32v24" {...line} strokeWidth={8} />
    <Label x={145} y={172} size={64}>
      7
    </Label>
    <Badge x={222} y={186} s={1.9} kind="yes" />
  </Scene>
);

/** A paper bag and a cup to go. */
const Takeaway: Drawing = () => (
  <Scene>
    <path d="M92 70V54a26 26 0 0 1 52 0v16" fill="none" {...line} strokeWidth={7} />
    <path d="M52 70h132l12 138H40z" fill={YELLOW} {...line} />
    <path d="M52 70h132l3 26H50z" fill={WHITE} {...line} />
    <Plate x={83} y={142} s={1.05} />
    <path d="M222 112h58l-8 96h-42z" fill={WHITE} {...line} />
    <rect x="216" y="96" width="70" height="18" rx="6" fill={CORAL} {...line} />
    <path d="M225 142h52l-3 30h-46z" fill={TEAL} {...line} />
  </Scene>
);

/** Careful: nuts. */
const Allergy: Drawing = () => (
  <Scene bg={SAND}>
    <path
      d="M124 42a14 14 0 0 1 24 0l76 134a14 14 0 0 1-12 21H60a14 14 0 0 1-12-21z"
      fill={YELLOW}
      {...line}
      strokeWidth={5}
    />
    <path d="M136 88v52" {...line} strokeWidth={13} />
    <circle cx="136" cy="168" r="8" fill={INK} />
    <g transform="rotate(24 262 150)">
      <path
        d="M262 96c18 0 26 14 24 28-1 9-6 12-6 20s10 12 10 28c0 18-12 30-28 30s-28-12-28-30c0-16 10-20 10-28s-5-11-6-20c-2-14 6-28 24-28z"
        fill={SKIN.tan}
        {...line}
      />
      <path d="M254 116v14M270 116v14M252 168v16M272 168v16" {...line} strokeWidth={2.5} />
    </g>
  </Scene>
);

/** An order goes from one table to another. */
const MoveTable: Drawing = () => (
  <Scene>
    <rect
      x="28"
      y="104"
      width="96"
      height="96"
      rx="18"
      fill={WHITE}
      {...line}
      strokeDasharray="7 9"
    />
    <Label x={76} y={168} size={46} fill={GREY}>
      3
    </Label>
    <rect x="196" y="104" width="96" height="96" rx="18" fill={YELLOW} {...line} />
    <Label x={244} y={168} size={46}>
      4
    </Label>
    <Arrow d="M78 88q82-74 152-8" tip={[240, 94]} turn={52} color={CORAL} />
  </Scene>
);

const Discount: Drawing = () => (
  <Scene bg={SAND}>
    <g transform="rotate(-10 160 120)">
      {[0, 30, 60].map((turn) => (
        <rect
          key={turn}
          x="92"
          y="52"
          width="136"
          height="136"
          rx="16"
          fill={CORAL}
          {...line}
          transform={`rotate(${turn} 160 120)`}
        />
      ))}
      <circle cx="160" cy="120" r="66" fill={CORAL} />
      <Label x={160} y={148} size={80} fill={WHITE}>
        %
      </Label>
    </g>
  </Scene>
);

/** One bill in equal parts. */
const SplitBill: Drawing = () => (
  <Scene>
    {[24, 122, 220].map((x, index) => (
      <g key={x}>
        <Paper x={x} y={64} w={76} h={112} lines={2}>
          <circle cx="38" cy="40" r="24" fill={[YELLOW, MINT, CORAL][index]} {...line} />
          <Label x={38} y={49} size={26}>
            {index + 1}
          </Label>
        </Paper>
      </g>
    ))}
    {[111, 209].map((x) => (
      <path
        key={x}
        d={`M${x} 44v152`}
        stroke={INK}
        strokeWidth="3"
        strokeDasharray="4 9"
        strokeLinecap="round"
      />
    ))}
  </Scene>
);

/** Each guest with what they had. */
const EachOwn: Drawing = () => (
  <Scene bg={SAND}>
    <Person x={30} y={30} s={1.25} shirt={CORAL} skin="tan" look="bun" hair="#6b3f22" />
    <Person x={196} y={30} s={1.25} shirt={TEAL} skin="dark" />
    <path d="M-400 150H720v900H-400z" fill={YELLOW} />
    <path d="M-20 150h360" {...line} />
    <Plate x={36} y={172} s={1.1} />
    <path d="M222 162h44l-6 58h-32z" fill={WHITE} {...line} />
    <path d="M225 186h38l-4 34h-31z" fill={TEAL_DARK} {...line} />
    <path
      d="M160 146v110"
      stroke={INK}
      strokeWidth="3"
      strokeDasharray="4 9"
      strokeLinecap="round"
    />
  </Scene>
);

/** The money goes back to the guest. */
const Refund: Drawing = () => (
  <Scene>
    <Person x={20} y={76} s={1.5} shirt={TEAL} />
    <Note x={166} y={132} turn={-6} value="20" fill={YELLOW} />
    <Back x={240} y={72} s={1.15} />
  </Scene>
);

/** The same receipt, twice. */
const Copy: Drawing = () => (
  <Scene bg={SAND}>
    <Paper x={58} y={30} w={104} h={148} lines={7} />
    <Paper x={136} y={62} w={104} h={148} lines={5}>
      <rect x="14" y="16" width="76" height="26" rx="6" fill={TEAL} />
      <path d="M26 29h52" stroke={WHITE} strokeWidth="6" strokeLinecap="round" />
    </Paper>
  </Scene>
);

/** The drawer of the till: money comes in and goes out. */
const CashOut: Drawing = () => (
  <Scene>
    <rect x="40" y="130" width="240" height="76" rx="10" fill={TEAL} {...line} />
    <rect x="58" y="110" width="204" height="34" rx="6" fill={INK} />
    <Note x={84} y={92} value="50" />
    <rect x="40" y="144" width="240" height="62" rx="10" fill={TEAL} {...line} />
    <path d="M136 174h48" {...line} strokeWidth={8} />
    <Arrow d="M112 82V52" tip={[112, 32]} turn={-90} color={CORAL} />
    <Arrow d="M204 34v30" tip={[204, 84]} turn={90} color={GREEN} />
  </Scene>
);

/** One line of the order is tapped, the others wait. */
const OneDish: Drawing = () => (
  <Scene bg={SAND}>
    <rect x="58" y="24" width="178" height="192" rx="14" fill={WHITE} {...line} />
    <path d="M58 60V38a14 14 0 0 1 14-14h150a14 14 0 0 1 14 14v22z" fill={INK} />
    <rect x="74" y="74" width="146" height="38" rx="8" fill={MINT} {...line} />
    <Badge x={96} y={93} s={0.75} kind="yes" />
    <path d="M118 93h70" stroke={INK} strokeWidth="6" strokeLinecap="round" />
    {[122, 170].map((y) => (
      <g key={y}>
        <rect
          x="74"
          y={y}
          width="146"
          height="34"
          rx="8"
          fill={TEAL_SOFT}
          {...line}
          strokeWidth={2}
        />
        <path d={`M90 ${y + 17}h84`} stroke={GREY} strokeWidth="6" strokeLinecap="round" />
      </g>
    ))}
    <Finger x={210} y={100} s={1} />
  </Scene>
);

/** An order that comes back to the screen. */
const Recall: Drawing = () => (
  <Scene>
    <rect x="40" y="50" width="128" height="150" rx="12" fill={YELLOW} {...line} />
    <path d="M58 82h70M58 106h92M58 130h54" stroke={INK} strokeWidth="6" strokeLinecap="round" />
    <rect x="58" y="154" width="92" height="28" rx="7" fill={GREEN} {...line} />
    <Back x={246} y={125} s={1.4} />
  </Scene>
);

/** The menu at the left of the backoffice: one place under the other. */
const Menu: Drawing = () => (
  <Scene bg={SAND}>
    <rect x="76" y="18" width="168" height="204" rx="14" fill={INK} />
    {[TEAL, YELLOW, WHITE, MINT, GREEN].map((color, row) => (
      <g key={color} transform={`translate(88 ${32 + row * 36})`}>
        {row === 2 && <rect x="-6" y="-4" width="156" height="34" rx="9" fill={CORAL} />}
        <rect x="2" y="2" width="22" height="22" rx="6" fill={color} />
        <path
          d={row % 2 ? 'M40 13h64' : 'M40 13h92'}
          stroke={row === 2 ? WHITE : GREY}
          strokeWidth="8"
          strokeLinecap="round"
        />
      </g>
    ))}
    <Finger x={218} y={120} s={1.05} />
  </Scene>
);

export const JOB_DRAWINGS = {
  menu: Menu,
  'enter-pin': EnterPin,
  practice: Practice,
  price: Price,
  extras: Extras,
  room: Room,
  'new-pin': NewPin,
  leaves: Leaves,
  hours: Hours,
  sales: Sales,
  'day-book': DayBook,
  takeaway: Takeaway,
  allergy: Allergy,
  'move-table': MoveTable,
  discount: Discount,
  'split-bill': SplitBill,
  'each-own': EachOwn,
  refund: Refund,
  copy: Copy,
  'cash-out': CashOut,
  'one-dish': OneDish,
  recall: Recall,
} satisfies Record<string, Drawing>;
