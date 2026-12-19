/**
 * One room per job, ground floor first. Each room has the company's sign,
 * drawn as an extruded plaque like the IMD mark, and a scene that shows
 * the work itself: the INTAL newsletter, the WBTVD catalog, five launched
 * MVPs, the imaging viewer, Fan Tokens in a stadium and the Leboncoin
 * homepage with its Core Web Vitals.
 *
 * Warner Bros. Television, Qmenta, Paisanos and Socios.com use their official logo
 * files (public/logos); IDB and Leboncoin are still wordmarks
 * in their brand colours until their official files are added.
 */
import type { ReactNode } from "react";
import {
  Envelope,
  FLOOR_H,
  Room,
  SLAB,
  floorY,
  pts,
} from "@/components/atoms/geometry";

const FONT = "var(--font-space-grotesk), sans-serif";

const T = ({
  x,
  y,
  size,
  fill,
  weight = 700,
  anchor = "start",
  spacing,
  children,
}: {
  x: number;
  y: number;
  size: number;
  fill: string;
  weight?: number;
  anchor?: "start" | "middle" | "end";
  spacing?: number;
  children: ReactNode;
}) => (
  <text
    x={x}
    y={y}
    fontSize={size}
    fontWeight={weight}
    fill={fill}
    textAnchor={anchor}
    letterSpacing={spacing}
    fontFamily={FONT}
  >
    {children}
  </text>
);

/** Extruded sign plaque, light from the top left. */
const Plaque = ({
  x,
  y,
  w,
  h,
  face,
  side,
  rx = 10,
  jump,
  label,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  face: string;
  side: string;
  rx?: number;
  /** Story step this logo jumps to when clicked, like the menu. */
  jump?: string;
  /** Tooltip for a clickable logo. */
  label?: string;
  children?: ReactNode;
}) => (
  <g data-jump={jump} className={jump ? "logo-link" : undefined}>
    {label && <title>{label}</title>}
    <rect x={x + 5} y={y + 6} width={w} height={h} rx={rx} fill={side} />
    <rect x={x} y={y} width={w} height={h} rx={rx} fill={face} />
    <rect
      x={x + rx}
      y={y + 4}
      width={w - rx * 2}
      height={3}
      rx={1.5}
      fill="#fff"
      opacity={0.28}
    />
    {children}
  </g>
);

/** Monitor or wall screen: bezel plus display area. */
const Screen = ({
  x,
  y,
  w,
  h,
  bezel = "#1f2330",
  display = "#ffffff",
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  bezel?: string;
  display?: string;
  children?: ReactNode;
}) => (
  <g>
    <rect
      x={x + 4}
      y={y + 5}
      width={w}
      height={h}
      rx={8}
      fill="#000"
      opacity={0.15}
    />
    <rect x={x} y={y} width={w} height={h} rx={8} fill={bezel} />
    <rect
      x={x + 6}
      y={y + 6}
      width={w - 12}
      height={h - 12}
      rx={4}
      fill={display}
    />
    {children}
  </g>
);

const Lines = ({
  x,
  y,
  widths,
  gap = 7,
  fill = "#d5dde6",
  h = 3.5,
}: {
  x: number;
  y: number;
  widths: number[];
  gap?: number;
  fill?: string;
  h?: number;
}) => (
  <g>
    {widths.map((w, i) => (
      <rect
        key={i}
        x={x}
        y={y + i * gap}
        width={w}
        height={h}
        rx={h / 2}
        fill={fill}
      />
    ))}
  </g>
);

const Plant = ({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})`}>
    {/* the leaves sway a little, as in a breeze; the pot stays put */}
    <g className="move-sway">
      <ellipse
        cx={x - 10}
        cy={y - 62}
        rx={10}
        ry={24}
        fill="#4f9d64"
        transform={`rotate(-24 ${x - 10} ${y - 62})`}
      />
      <ellipse
        cx={x + 12}
        cy={y - 66}
        rx={10}
        ry={26}
        fill="#5fb377"
        transform={`rotate(20 ${x + 12} ${y - 66})`}
      />
      <ellipse cx={x + 1} cy={y - 76} rx={9} ry={28} fill="#6cc283" />
    </g>
    <path d={`M${x - 20} ${y} l6 -34 h30 l6 34 Z`} fill="#e9805a" />
    <rect x={x - 16} y={y - 38} width={34} height={6} rx={3} fill="#d26a47" />
  </g>
);

/** How a floor object moves (CSS classes in globals.css, off with reduced motion). */
type MotionKind = "pulse" | "shake" | "spin" | "swing";

/** Wraps an object in its motion. `delay` keeps objects out of step. */
const Motion = ({
  kind,
  delay,
  children,
}: {
  kind: MotionKind;
  delay: number;
  children: ReactNode;
}) => (
  <g className={`move-${kind}`} style={{ animationDelay: `${delay}s` }}>
    {children}
  </g>
);

const Desk = ({
  x,
  w,
  y,
  top = "#d4a16c",
  front = "#b47f4b",
}: {
  x: number;
  w: number;
  y: number;
  top?: string;
  front?: string;
}) => (
  <g>
    <polygon
      points={pts([
        [x, y - 84],
        [x + w, y - 84],
        [x + w + 18, y - 96],
        [x + 18, y - 96],
      ])}
      fill={top}
    />
    <rect x={x} y={y - 84} width={w} height={10} rx={2} fill={front} />
    <rect x={x + 10} y={y - 74} width={9} height={52} fill="#9c6b3c" />
    <rect x={x + w - 18} y={y - 74} width={9} height={52} fill="#8a5c31" />
  </g>
);

const roomTop = (floor: number) => floorY(floor) - FLOOR_H + SLAB;

/** Ground floor: IDB, the INTAL newsletters and site, in Buenos Aires. */
const IdbRoom = () => {
  const y = floorY(0);
  const top = roomTop(0);
  return (
    <Room
      floor={0}
      wall="#dcebf6"
      side="#bfd5e8"
      ground="#e9cfa8"
      groundEdge="#c9a77c"
    >
      <Plaque
        jump="idb"
        label="IDB floor"
        x={170}
        y={top + 18}
        w={196}
        h={56}
        face="#0b4f8a"
        side="#073560"
      >
        <T x={186} y={top + 56} size={28} fill="#fff" spacing={1}>
          IDB
        </T>
        <rect
          x={248}
          y={top + 30}
          width={2}
          height={32}
          fill="#fff"
          opacity={0.4}
        />
        <T x={260} y={top + 46} size={15} fill="#fff">
          INTAL
        </T>
        <T x={260} y={top + 63} size={10} fill="#a9cdee" weight={500}>
          Buenos Aires
        </T>
      </Plaque>

      {/* window onto Buenos Aires, with the Obelisco */}
      <rect x={392} y={top + 30} width={150} height={108} rx={6} fill="#fff" />
      <rect
        x={399}
        y={top + 37}
        width={136}
        height={94}
        rx={3}
        fill="#9fd5f3"
      />
      <path
        d={`M399 ${top + 116} h28 v-22 h18 v22 h20 v-30 h22 v30 h48 v15 h-136 Z`}
        fill="#b7cbdc"
      />
      <polygon
        points={pts([
          [464, top + 131],
          [468, top + 58],
          [472, top + 131],
        ])}
        fill="#f3f1ec"
      />
      <polygon
        points={pts([
          [468, top + 52],
          [465, top + 60],
          [471, top + 60],
        ])}
        fill="#f3f1ec"
      />
      <rect
        x={466.5}
        y={top + 37}
        width={3}
        height={94}
        fill="#fff"
        opacity={0.7}
      />

      {/* the newsletter on screen, envelopes leaving */}
      <Desk x={580} w={190} y={y} />
      {/* monitor, a bit smaller, its base resting on the desk top */}
      <g
        transform={`translate(685 ${y - 90}) scale(0.8) translate(-685 ${-(top + 161)})`}
      >
        <Screen x={600} y={top + 34} w={170} h={110}>
          <rect
            x={606}
            y={top + 40}
            width={158}
            height={18}
            rx={3}
            fill="#0b4f8a"
          />
          <T x={613} y={top + 53} size={10} fill="#fff">
            Conexión INTAL
          </T>
          <rect
            x={612}
            y={top + 64}
            width={60}
            height={42}
            rx={3}
            fill="#cfe3f3"
          />
          <path
            d={`M612 ${top + 106} l18 -18 l12 10 l12 -16 l18 24 Z`}
            fill="#8bb7dd"
          />
          <Lines x={680} y={top + 66} widths={[76, 64, 72, 50, 70]} />
          <Motion kind="pulse" delay={1.4}>
            <rect
              x={612}
              y={top + 114}
              width={56}
              height={14}
              rx={7}
              fill="#e0337a"
            />
            <T x={640} y={top + 124} size={8} fill="#fff" anchor="middle">
              Subscribe
            </T>
          </Motion>
        </Screen>
        <rect x={679} y={top + 144} width={12} height={14} fill="#3a4052" />
        <rect
          x={665}
          y={top + 156}
          width={40}
          height={5}
          rx={2.5}
          fill="#3a4052"
        />
      </g>
      <g className="bob">
        <Envelope x={560} y={top + 40} r={-12} />
        <Envelope x={548} y={top + 74} r={8} />
        <Envelope x={566} y={top + 104} r={-4} />
      </g>

      <Plant x={180} y={y - 18} />
    </Room>
  );
};

/** First floor: Warner Bros. TV, the WBTVD.com catalog and screeners. */
const WarnerRoom = () => {
  const y = floorY(1);
  const top = roomTop(1);
  const seat = (x: number, sy: number, k: string) => (
    <g key={k}>
      <rect x={x} y={sy - 44} width={42} height={30} rx={10} fill="#a8233d" />
      <rect x={x + 3} y={sy - 42} width={36} height={8} rx={4} fill="#c83a55" />
      <rect
        x={x - 3}
        y={sy - 18}
        width={48}
        height={14}
        rx={6}
        fill="#8c1c33"
      />
    </g>
  );
  const posters = [
    "#f08a4b",
    "#5b7fd6",
    "#e0337a",
    "#2fb5a8",
    "#ffd84a",
    "#8b5cc4",
    "#f4a6c0",
    "#4f9d64",
    "#ff7a3d",
    "#6cc2e8",
  ];
  return (
    <Room
      floor={1}
      wall="#3b1d31"
      side="#2b1424"
      ground="#5b2a40"
      groundEdge="#3d1a2b"
    >
      {/* official Warner Bros. Television logo on a light plaque */}
      <Plaque
        jump="warner"
        label="Warner Bros. floor"
        x={176}
        y={top + 12}
        w={104}
        h={104}
        face="#fff8f2"
        side="#8c6a7c"
      >
        <image
          href="/logos/warner-bros-television.svg"
          x={187}
          y={top + 20}
          width={82}
          height={88}
          preserveAspectRatio="xMidYMid meet"
        />
      </Plaque>

      {/* the WBTVD catalog on the big screen */}
      <Screen
        x={420}
        y={top + 14}
        w={380}
        h={150}
        bezel="#1b0f18"
        display="#140c1d"
      >
        <rect
          x={426}
          y={top + 20}
          width={368}
          height={20}
          rx={3}
          fill="#1d5fb8"
        />
        <T x={436} y={top + 35} size={12} fill="#fff">
          WBTVD.com
        </T>
        <rect
          x={680}
          y={top + 25}
          width={104}
          height={10}
          rx={5}
          fill="#ffffff"
          opacity={0.3}
        />
        {posters.map((c, i) => (
          <g key={c}>
            <rect
              x={436 + (i % 5) * 70}
              y={top + 48 + Math.floor(i / 5) * 54}
              width={60}
              height={46}
              rx={4}
              fill={c}
            />
            <circle
              cx={466 + (i % 5) * 70}
              cy={top + 66 + Math.floor(i / 5) * 54}
              r={9}
              fill="#fff"
              opacity={0.3}
            />
          </g>
        ))}
        <rect
          x={570}
          y={top + 48}
          width={60}
          height={46}
          rx={4}
          fill="none"
          stroke="#fff"
          strokeWidth={2.5}
        />
        <circle cx={600} cy={top + 71} r={11} fill="#1b0f18" opacity={0.75} />
        <polygon
          points={pts([
            [596, top + 65],
            [596, top + 77],
            [606, top + 71],
          ])}
          fill="#fff"
        />
      </Screen>
      <Motion kind="pulse" delay={0.6}>
        <Plaque
          x={680}
          y={top + 170}
          w={110}
          h={22}
          face="#e0337a"
          side="#8c1c4a"
          rx={11}
        >
          <T x={735} y={top + 185} size={10} fill="#fff" anchor="middle">
            ▶ Watch screener
          </T>
        </Plaque>
      </Motion>

      {/* projector, its beam flickering like film running */}
      <rect
        x={160}
        y={top + 130}
        width={24}
        height={16}
        rx={3}
        fill="#1b0f18"
      />
      <polygon
        points={pts([
          [184, top + 134],
          [420, top + 30],
          [420, top + 150],
        ])}
        fill="#fff4c9"
        opacity={0.1}
        className="move-beam"
      />

      {[0, 1, 2, 3, 4, 5, 6].map((i) => seat(250 + i * 58, y - 22, `b${i}`))}
      {[0, 1, 2, 3, 4, 5].map((i) => seat(160 + i * 58, y - 4, `f${i}`))}
    </Room>
  );
};

/** Floor 2: Paisanos.io, five MVPs shipped with founders. */
const PaisanosRoom = () => {
  const y = floorY(2);
  const top = roomTop(2);
  const mvps: Array<{ c: string; icon: ReactNode }> = [
    {
      c: "#ffd84a",
      icon: (
        <T x={0} y={6} size={18} fill="#7a5a00" anchor="middle">
          $
        </T>
      ),
    },
    {
      c: "#ff9fc4",
      icon: (
        <path
          d="M-3 -9 h6 v6 h6 v6 h-6 v6 h-6 v-6 h-6 v-6 h6 Z"
          fill="#c42a68"
        />
      ),
    },
    {
      c: "#8fe0d8",
      icon: (
        <path
          d="M-11 -2 L0 -8 L11 -2 L0 4 Z M-6 1 v5 q6 4 12 0 v-5"
          fill="#0c6f69"
        />
      ),
    },
    { c: "#c9b6f2", icon: <polygon points="-5,-7 -5,7 7,0" fill="#5b3a86" /> },
    {
      c: "#ffd84a",
      icon: (
        <T x={0} y={6} size={18} fill="#7a5a00" anchor="middle">
          $
        </T>
      ),
    },
  ];
  return (
    <Room
      floor={2}
      wall="#ffe3c9"
      side="#f4c9a3"
      ground="#9aa0ab"
      groundEdge="#7d838e"
    >
      <Plaque
        jump="paisanos"
        label="Paisanos.io floor"
        x={170}
        y={top + 18}
        w={170}
        h={48}
        face="#ffffff"
        side="#e2c3a6"
      >
        <image
          href="/logos/paisanos.png"
          x={182}
          y={top + 27}
          width={146}
          height={30}
          preserveAspectRatio="xMidYMid meet"
        />
      </Plaque>

      {/* five launched MVPs: fintech, health, education, media, fintech */}
      <T x={380} y={top + 44} size={16} fill="#7a4a2a">
        5 MVPs shipped with founders
      </T>
      <T x={172} y={top + 92} size={11} fill="#a0623a" weight={500}>
        The Art of Building Ideas.
      </T>
      {mvps.map((m, i) => (
        <g key={i} transform={`translate(${410 + i * 74} ${top + 96})`}>
          <rect x={-32} y={-34} width={64} height={78} rx={6} fill="#fff" />
          <rect x={-26} y={-28} width={52} height={40} rx={4} fill={m.c} />
          <g transform="translate(0 -8)">{m.icon}</g>
          <path d="M-8 34 l8 -14 l8 14 Z" fill="#4f9d64" />
          <rect x={-20} y={18} width={40} height={4} rx={2} fill="#e7d9c9" />
          <circle cx={22} cy={-28} r={7} fill="#4f9d64" />
          <path
            d="M18.5 -28 l2.4 2.4 l4.2 -4.6"
            stroke="#fff"
            strokeWidth={1.8}
            fill="none"
            strokeLinecap="round"
          />
        </g>
      ))}

      {/* backend server rack, blinking */}
      <rect x={744} y={y - 150} width={60} height={128} rx={6} fill="#2b2f3a" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect
            x={750}
            y={y - 142 + i * 30}
            width={48}
            height={22}
            rx={3}
            fill="#3a4052"
          />
          <circle
            className="led"
            style={{ animationDelay: `${i * 0.3}s` }}
            cx={759}
            cy={y - 131 + i * 30}
            r={3}
            fill={["#4fe08a", "#4fe08a", "#ffd84a", "#4fe08a"][i]}
          />
          <rect
            x={768}
            y={y - 133 + i * 30}
            width={24}
            height={4}
            rx={2}
            fill="#5b6275"
          />
        </g>
      ))}

      {/* rocket on its launch pad */}
      <Motion kind="shake" delay={0.3}>
        <g transform={`translate(190 ${y - 50}) scale(3.2)`}>
          <path
            d="M0 -10 C6 -5 5 4 3.5 6 L-3.5 6 C-5 4 -6 -5 0 -10 Z"
            fill="#f4f1fb"
          />
          <path
            d="M-3.5 1 l-3.5 6 l3.5 -1 Z M3.5 1 l3.5 6 l-3.5 -1 Z"
            fill="#e0337a"
          />
          <circle cx={0} cy={-2.5} r={2} fill="#139c95" />
          <path
            className="move-flicker"
            d="M-2 6 l2 4 l2 -4 Z"
            fill="#ffb347"
          />
        </g>
      </Motion>
      <rect x={164} y={y - 24} width={52} height={8} rx={3} fill="#5b6275" />
    </Room>
  );
};

/** Floor 3: Qmenta, the imaging viewer used by researchers and clinicians. */
const QmentaRoom = () => {
  const y = floorY(3);
  const top = roomTop(3);
  const view = (x: number, k: number) => (
    <g key={k}>
      <rect x={x} y={top + 62} width={96} height={86} rx={3} fill="#0d121a" />
      {k === 0 ? (
        <ellipse cx={x + 48} cy={top + 105} rx={28} ry={34} fill="#aab6c4" />
      ) : k === 1 ? (
        <path
          d={`M${x + 22} ${top + 128} C${x + 14} ${top + 90} ${x + 36} ${top + 70} ${x + 58} ${top + 74} C${x + 82} ${top + 80} ${x + 84} ${top + 108} ${x + 70} ${top + 126} L${x + 50} ${top + 140} Z`}
          fill="#aab6c4"
        />
      ) : (
        <ellipse cx={x + 48} cy={top + 102} rx={34} ry={30} fill="#aab6c4" />
      )}
      <path
        d={`M${x + 30} ${top + 96} q10 -8 18 0 q8 8 18 0 M${x + 30} ${top + 112} q10 -6 18 0 q8 6 18 0`}
        stroke="#6f7f92"
        strokeWidth={2}
        fill="none"
      />
      <circle
        cx={x + 40 + k * 6}
        cy={top + 102}
        r={6}
        fill="#e0337a"
        opacity={0.85}
      />
      <path
        d={`M${x + 48} ${top + 66} v78 M${x + 4} ${top + 105} h88`}
        stroke="#4fe0d0"
        strokeWidth={0.8}
        opacity={0.7}
      />
    </g>
  );
  return (
    <Room
      floor={3}
      wall="#e3f3f0"
      side="#c6e4de"
      ground="#dde3ea"
      groundEdge="#b9c3cf"
    >
      <Plaque
        jump="qmenta"
        label="Qmenta floor"
        x={170}
        y={top + 18}
        w={176}
        h={48}
        face="#ffffff"
        side="#b9cdd0"
      >
        <image
          href="/logos/qmenta.png"
          x={184}
          y={top + 29}
          width={148}
          height={26}
          preserveAspectRatio="xMidYMid meet"
        />
      </Plaque>
      <T x={172} y={top + 92} size={11} fill="#3c6f6a" weight={500}>
        Medical imaging · clinical trials
      </T>

      {/* the imaging viewer */}
      <Screen
        x={364}
        y={top + 14}
        w={340}
        h={150}
        bezel="#1d2736"
        display="#151c27"
      >
        <rect
          x={370}
          y={top + 20}
          width={328}
          height={16}
          rx={3}
          fill="#22303f"
        />
        <circle cx={380} cy={top + 28} r={3} fill="#139c95" />
        <Lines x={390} y={top + 26} widths={[60]} fill="#5c6f84" />
        <T x={690} y={top + 31} size={8} fill="#8fe0d8" anchor="end">
          Cleveland Clinic · Study 12
        </T>
        {view(372, 0)}
        {view(472, 1)}
        {view(572, 2)}
        <Lines
          x={378}
          y={top + 46}
          widths={[40, 28]}
          gap={6}
          fill="#5c6f84"
          h={3}
        />
        <rect
          x={672}
          y={top + 62}
          width={20}
          height={86}
          rx={3}
          fill="#22303f"
        />
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={676}
            y={top + 68 + i * 20}
            width={12}
            height={12}
            rx={2}
            fill={i === 1 ? "#139c95" : "#3a4a5c"}
          />
        ))}
      </Screen>

      {/* MRI scanner */}
      <circle cx={760} cy={y - 96} r={58} fill="#f3f6f9" />
      <circle
        cx={760}
        cy={y - 96}
        r={58}
        fill="none"
        stroke="#c9d3de"
        strokeWidth={4}
      />
      {/* the magnet ring turns */}
      <circle
        className="move-turn"
        cx={760}
        cy={y - 96}
        r={42}
        fill="none"
        stroke="#9fb0c2"
        strokeWidth={3}
        strokeDasharray="14 9"
        strokeLinecap="round"
      />
      <circle cx={760} cy={y - 96} r={26} fill="#5b6b7c" />
      <circle cx={760} cy={y - 96} r={21} fill="#2a3442" />
      <rect x={700} y={y - 44} width={120} height={14} rx={6} fill="#c9d3de" />
      <rect x={734} y={y - 100} width={76} height={8} rx={4} fill="#139c95" />

      {/* lab coat on a hook */}
      <circle cx={312} cy={y - 104} r={4} fill="#8a96a3" />
      <path d={`M312 ${y - 100} l-24 16 v60 h48 v-60 Z`} fill="#ffffff" />
      <path
        d={`M312 ${y - 100} l-8 28 M312 ${y - 100} l8 28`}
        stroke="#c9d3de"
        strokeWidth={2}
      />
      <rect x={318} y={y - 62} width={10} height={8} rx={2} fill="#139c95" />
    </Room>
  );
};

/** Floor 4: Socios.com (Chiliz), Fan Tokens for 70+ sports brands. */
const SociosRoom = () => {
  const y = floorY(4);
  const top = roomTop(4);
  const scarves = [
    ["#d71920", "#ffffff"],
    ["#004d98", "#a50044"],
    ["#000000", "#ffffff"],
    ["#6cabdd", "#ffffff"],
    ["#fdb913", "#004170"],
  ];
  return (
    <Room
      floor={4}
      wall="#22305f"
      side="#18234a"
      ground="#4f9d64"
      groundEdge="#3f8352"
    >
      <path
        d={`M190 ${y - 6} L${800} ${y - 6}`}
        stroke="#ffffff"
        strokeWidth={2}
        opacity={0.5}
      />
      <path
        d={`M470 ${y} L480 ${y - 28}`}
        stroke="#ffffff"
        strokeWidth={2}
        opacity={0.5}
      />

      <Plaque
        jump="socios"
        label="Socios.com floor"
        x={170}
        y={top + 18}
        w={186}
        h={52}
        face="#ffffff"
        side="#9aa5bf"
      >
        <image
          href="/logos/socios.svg"
          x={184}
          y={top + 24}
          width={158}
          height={28}
          preserveAspectRatio="xMidYMid meet"
        />
        {/* subtitle, starting where the word "Socios" starts in the logo */}
        <T x={219.5} y={top + 62} size={11.5} fill="#e21c49" weight={500}>
          by Chiliz
        </T>
      </Plaque>

      {/* scarves of the clubs */}
      {scarves.map(([a, b], i) => (
        <g key={i} transform={`translate(${180 + i * 34} ${top + 86})`}>
          {[0, 1, 2, 3, 4].map((j) => (
            <rect
              key={j}
              x={0}
              y={j * 14}
              width={22}
              height={14}
              fill={j % 2 ? b : a}
            />
          ))}
          <path
            d="M0 70 v8 M5 70 v8 M11 70 v8 M17 70 v8 M22 70 v8"
            stroke={a}
            strokeWidth={2}
          />
        </g>
      ))}

      {/* stadium scoreboard: two equal panels, big figure over its label */}
      <Screen
        x={382}
        y={top + 16}
        w={260}
        h={124}
        bezel="#0f1733"
        display="#1a2550"
      >
        <circle cx={402} cy={top + 36} r={6} fill="#d9a72b" />
        <circle cx={401.4} cy={top + 35.4} r={4.8} fill="#ffd84a" />
        <T x={414} y={top + 40} size={9} fill="#ffd84a" spacing={1.6}>
          FAN TOKENS
        </T>
        {[0, 1, 2, 3, 4].map((i) => (
          <circle
            key={i}
            cx={596 + i * 8}
            cy={top + 36}
            r={2}
            fill="#e21c49"
            opacity={0.5 + i * 0.1}
          />
        ))}
        {[
          ["2.5M", "FANS"],
          ["70+", "CLUBS"],
        ].map(([figure, label], i) => (
          <g key={label}>
            <rect
              x={396 + i * 120}
              y={top + 50}
              width={112}
              height={76}
              rx={6}
              fill="#0f1733"
              stroke="#2c3d7a"
              strokeWidth={1.5}
            />
            <T
              x={452 + i * 120}
              y={top + 95}
              size={28}
              fill="#ffffff"
              anchor="middle"
            >
              {figure}
            </T>
            <T
              x={452 + i * 120}
              y={top + 114}
              size={9}
              fill="#a9b8ea"
              anchor="middle"
              weight={600}
              spacing={2}
            >
              {label}
            </T>
          </g>
        ))}
      </Screen>

      {/* floodlight */}
      <rect x={666} y={top + 22} width={60} height={30} rx={4} fill="#e8ecf5" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={678 + i * 18} cy={top + 37} r={6} fill="#fff7d1" />
      ))}
      <rect x={693} y={top + 52} width={6} height={44} fill="#9aa5bf" />

      {/* phones: the app with Fan Tokens and Rewards */}
      {["Fan Token", "Rewards"].map((label, i) => (
        <g key={label}>
          <rect
            x={670 + i * 70}
            y={y - 128}
            width={52}
            height={96}
            rx={10}
            fill="#0f1733"
          />
          <rect
            x={674 + i * 70}
            y={y - 122}
            width={44}
            height={82}
            rx={6}
            fill={i ? "#e21c49" : "#139c95"}
          />
          <Motion kind="spin" delay={0.2 + i * 0.5}>
            <circle cx={696 + i * 70} cy={y - 92} r={12} fill="#ffd84a" />
          </Motion>
          <T x={696 + i * 70} y={y - 56} size={8} fill="#fff" anchor="middle">
            {label}
          </T>
        </g>
      ))}
    </Room>
  );
};

/** Floor 5: Leboncoin in Paris, the web homepage. */
const LeboncoinRoom = () => {
  const y = floorY(5);
  const top = roomTop(5);
  const colors = [
    "#ffb47a",
    "#8fd19e",
    "#a7c7f2",
    "#ffd84a",
    "#f4a6c0",
    "#c9b6f2",
    "#8fe0d8",
    "#ffc9a3",
  ];
  return (
    <Room
      floor={5}
      wall="#fff1e3"
      side="#f6d8bb"
      ground="#e9cfa8"
      groundEdge="#c9a77c"
    >
      <Plaque
        jump="leboncoin"
        label="Leboncoin floor"
        x={170}
        y={top + 18}
        w={176}
        h={48}
        face="#ffffff"
        side="#e7c9a8"
      >
        <T x={258} y={top + 49} size={22} fill="#ff6e14" anchor="middle">
          leboncoin
        </T>
      </Plaque>
      <T x={174} y={top + 84} size={11} fill="#a0623a" weight={500}>
        30M+ monthly visitors
      </T>

      {/* the homepage */}
      <Screen x={364} y={top + 12} w={300} h={160} bezel="#2b2f3a">
        <rect
          x={370}
          y={top + 18}
          width={288}
          height={22}
          rx={3}
          fill="#ffffff"
        />
        <T x={378} y={top + 34} size={11} fill="#ff6e14">
          leboncoin
        </T>
        <rect
          x={446}
          y={top + 23}
          width={150}
          height={12}
          rx={6}
          fill="#f2ede6"
        />
        <rect
          x={602}
          y={top + 23}
          width={48}
          height={12}
          rx={6}
          fill="#ff6e14"
        />
        {["Immobilier", "Véhicules", "Emploi", "Mode"].map((v, i) => (
          <g key={v}>
            <rect
              x={376 + i * 70}
              y={top + 46}
              width={62}
              height={14}
              rx={7}
              fill={i === 0 ? "#1b1530" : "#f2ede6"}
            />
            <T
              x={407 + i * 70}
              y={top + 56}
              size={7.5}
              fill={i === 0 ? "#fff" : "#5b5566"}
              anchor="middle"
              weight={600}
            >
              {v}
            </T>
          </g>
        ))}
        {colors.map((c, i) => (
          <g key={i}>
            <rect
              x={376 + (i % 4) * 70}
              y={top + 66 + Math.floor(i / 4) * 50}
              width={62}
              height={44}
              rx={4}
              fill="#f8f4ef"
            />
            <rect
              x={379 + (i % 4) * 70}
              y={top + 69 + Math.floor(i / 4) * 50}
              width={56}
              height={24}
              rx={3}
              fill={c}
            />
            <rect
              x={379 + (i % 4) * 70}
              y={top + 97 + Math.floor(i / 4) * 50}
              width={34}
              height={4}
              rx={2}
              fill="#c9c2b8"
            />
            <rect
              x={379 + (i % 4) * 70}
              y={top + 104 + Math.floor(i / 4) * 50}
              width={20}
              height={4}
              rx={2}
              fill="#ff6e14"
            />
          </g>
        ))}
      </Screen>

      {/* Core Web Vitals panel, compact so it clears the price tag below */}
      <Plaque x={690} y={top + 16} w={108} h={72} face="#ffffff" side="#e7c9a8">
        <T x={700} y={top + 33} size={9} fill="#1b1530">
          Core Web Vitals
        </T>
        {["LCP", "INP", "CLS"].map((m, i) => (
          <g key={m}>
            <circle cx={705} cy={top + 46 + i * 14} r={4} fill="#0cce6b" />
            <T
              x={715}
              y={top + 49.5 + i * 14}
              size={9}
              fill="#5b5566"
              weight={600}
            >
              {m}
            </T>
            <rect
              x={744}
              y={top + 43.5 + i * 14}
              width={42 - i * 6}
              height={5}
              rx={2.5}
              fill="#0cce6b"
              opacity={0.5}
            />
          </g>
        ))}
      </Plaque>

      {/* price tag stand */}
      <rect x={720} y={y - 100} width={6} height={78} fill="#b88552" />
      <Motion kind="swing" delay={0.5}>
        <path d={`M726 ${y - 96} h40 l12 12 l-12 12 h-40 Z`} fill="#ff6e14" />
        <circle cx={764} cy={y - 84} r={2.6} fill="#fff1e3" />
        <T x={732} y={y - 80} size={11} fill="#fff">
          €
        </T>
      </Motion>
      {/* a smaller plant, clear of the visitors line above it */}
      <Plant x={200} y={y - 22} scale={0.68} />
    </Room>
  );
};

export const FloorRooms = () => (
  <g>
    <IdbRoom />
    <WarnerRoom />
    <PaisanosRoom />
    <QmentaRoom />
    <SociosRoom />
    <LeboncoinRoom />
  </g>
);
