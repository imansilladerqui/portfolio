/**
 * Bolita, the guide of the building story: a soft felt plush in a hooded
 * suit with a teal backpack, chibi proportions, light from the top left.
 * Drawn facing the viewer with the feet at (0, 0), about 98 units tall
 * (ears included). His rubber duck (`Duck`) is drawn on its own and moves
 * on its own (lib/duck.ts).
 *
 * Animated parts carry `data-pivot` + `data-origin`; the story loop rotates
 * them by setting the `transform` attribute directly (no React re-render).
 */

/** Soft felt body outline, feet at (0, 0). */
const BODY =
  "M0 -86 C25 -86 38 -68 38 -44 C38 -22 34 -8 21 -4 C9 -1 -9 -1 -21 -4 C-34 -8 -38 -22 -38 -44 C-38 -68 -25 -86 0 -86 Z";
/** Opening of the hood, where the face is. */
const FACE = { cx: 0, cy: -55, rx: 23, ry: 19.5 };

const Ear = ({ cx, rotate }: { cx: number; rotate: number }) => (
  <g transform={`rotate(${rotate} ${cx} -80)`}>
    <ellipse cx={cx} cy={-82} rx={10.5} ry={13} fill="url(#bo-ear)" />
    <ellipse cx={cx} cy={-81} rx={5.6} ry={8} fill="url(#bo-ear-in)" />
  </g>
);

const Mitten = ({ side }: { side: 1 | -1 }) => (
  <g transform={`translate(${side * 36} -36) rotate(${side * -22})`}>
    <rect
      x={-7.5}
      y={-6}
      width={15}
      height={21}
      rx={7.5}
      fill="url(#bo-limb)"
    />
    <ellipse
      cx={side * -5.5}
      cy={4}
      rx={3.4}
      ry={4.6}
      fill="url(#bo-limb)"
      transform={`rotate(${side * 25} ${side * -5.5} 4)`}
    />
    <rect x={-7.5} y={-6} width={15} height={5} rx={2.5} fill="#f3c7d1" />
  </g>
);

const Foot = ({ side }: { side: 1 | -1 }) => (
  <g>
    <ellipse cx={side * 13} cy={-6} rx={10.5} ry={7.5} fill="url(#bo-limb)" />
    <path
      d={`M${side * 13 - 9.6} -3.2 Q${side * 13} 2.6 ${side * 13 + 9.6} -3.2`}
      stroke="#e0337a"
      strokeWidth={2.6}
      strokeLinecap="round"
      fill="none"
    />
  </g>
);

/** The rubber duck, feet at (0, 0). */
export const Duck = () => (
  <g>
    <ellipse cx={0} cy={0} rx={9} ry={2.4} fill="#1b1530" opacity={0.18} />
    <ellipse cx={0} cy={-6} rx={9.6} ry={6.6} fill="#ffd23f" />
    <path
      d="M-7 -7 q-3.6 -3.6 0 -4.8"
      stroke="#f2b51c"
      strokeWidth={1.6}
      fill="none"
    />
    <circle cx={4.8} cy={-14.4} r={5.5} fill="#ffd23f" />
    <path d="M9.6 -15 l4.8 1.2 l-4.8 1.9 Z" fill="#ff8a1f" />
    <circle cx={6.5} cy={-16} r={1.1} fill="#1b1530" />
    <ellipse cx={-1} cy={-9} rx={3.6} ry={1.6} fill="#fff" opacity={0.35} />
  </g>
);

/**
 * Bolita v4: a hooded felt plush with real volume. Soft shading is painted
 * with blurred shapes clipped to the body and the eyes blink (CSS, `.bo-blink`).
 */
export const Bolita = () => (
  <g>
    <defs>
      <filter id="bo-blur-l" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation={6} />
      </filter>
      <filter id="bo-blur-m" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation={2.6} />
      </filter>
      <filter id="bo-blur-s" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation={1.3} />
      </filter>
      <clipPath id="bo-clip-body">
        <path d={BODY} />
      </clipPath>
      <clipPath id="bo-clip-face">
        <ellipse cx={FACE.cx} cy={FACE.cy} rx={FACE.rx} ry={FACE.ry} />
      </clipPath>
      <radialGradient id="bo-body" cx="0.36" cy="0.28" r="0.85">
        <stop offset="0" stopColor="#fffdf8" />
        <stop offset="0.6" stopColor="#f7ecdd" />
        <stop offset="1" stopColor="#e6d2b6" />
      </radialGradient>
      <radialGradient id="bo-limb" cx="0.35" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#fffaf2" />
        <stop offset="1" stopColor="#dcc7a8" />
      </radialGradient>
      <radialGradient id="bo-face" cx="0.45" cy="0.4" r="0.75">
        <stop offset="0" stopColor="#fff1e4" />
        <stop offset="1" stopColor="#f7d9c3" />
      </radialGradient>
      <radialGradient id="bo-ear" cx="0.4" cy="0.3" r="0.85">
        <stop offset="0" stopColor="#fffaf2" />
        <stop offset="1" stopColor="#dcc7a8" />
      </radialGradient>
      <radialGradient id="bo-ear-in" cx="0.5" cy="0.45" r="0.6">
        <stop offset="0" stopColor="#ffc9d6" />
        <stop offset="1" stopColor="#f09ab1" />
      </radialGradient>
      <radialGradient id="bo-eye" cx="0.5" cy="0.35" r="0.75">
        <stop offset="0" stopColor="#4b3a6e" />
        <stop offset="0.7" stopColor="#22182f" />
        <stop offset="1" stopColor="#140e1d" />
      </radialGradient>
      <linearGradient id="bo-pack" x1="0" y1="0" x2="0.6" y2="1">
        <stop offset="0" stopColor="#35cfc4" />
        <stop offset="1" stopColor="#0b6c66" />
      </linearGradient>
      <pattern
        id="bo-felt"
        width="3.2"
        height="3.2"
        patternUnits="userSpaceOnUse"
      >
        <circle cx="0.8" cy="0.8" r="0.5" fill="#a48a68" />
        <circle cx="2.4" cy="2.3" r="0.35" fill="#fff" />
      </pattern>
    </defs>

    {/* contact shadow */}
    <ellipse
      cx={0}
      cy={0}
      rx={32}
      ry={6}
      fill="#1b1530"
      opacity={0.22}
      filter="url(#bo-blur-m)"
    />

    {/* backpack, peeking out on both sides */}
    <rect x={-45} y={-66} width={90} height={48} rx={18} fill="url(#bo-pack)" />
    {/* legs */}
    <g data-pivot="leg-l" data-origin="-12 -12">
      <Foot side={-1} />
    </g>
    <g data-pivot="leg-r" data-origin="12 -12">
      <Foot side={1} />
    </g>

    <Ear cx={-20} rotate={-16} />
    <Ear cx={21} rotate={24} />

    {/* body with painted volume */}
    <path d={BODY} fill="url(#bo-body)" />
    <g clipPath="url(#bo-clip-body)">
      <path d={BODY} fill="url(#bo-felt)" opacity={0.08} />
      {/* core shadow, bottom right */}
      <ellipse
        cx={22}
        cy={-14}
        rx={30}
        ry={26}
        fill="#b89a74"
        opacity={0.45}
        filter="url(#bo-blur-l)"
      />
      {/* warm bounce light from the floor */}
      <ellipse
        cx={0}
        cy={2}
        rx={30}
        ry={6}
        fill="#ffc7a8"
        opacity={0.55}
        filter="url(#bo-blur-m)"
      />
      {/* key light, top left */}
      <ellipse
        cx={-16}
        cy={-74}
        rx={16}
        ry={8}
        fill="#fff"
        opacity={0.9}
        filter="url(#bo-blur-m)"
      />
    </g>

    {/* straps over the shoulders */}
    <path
      d="M-22 -40 Q-24 -26 -26 -12"
      stroke="#139c95"
      strokeWidth={5.5}
      strokeLinecap="round"
      fill="none"
    />
    <path
      d="M22 -40 Q24 -26 26 -12"
      stroke="#0e857e"
      strokeWidth={5.5}
      strokeLinecap="round"
      fill="none"
    />
    <rect x={-30} y={-26} width={8} height={5.5} rx={2} fill="#0b6c66" />
    <rect x={22} y={-26} width={8} height={5.5} rx={2} fill="#0b6c66" />

    {/* hood rim with stitches */}
    <ellipse
      cx={FACE.cx}
      cy={FACE.cy}
      rx={FACE.rx + 4}
      ry={FACE.ry + 4}
      fill="#efe0cb"
    />
    <ellipse
      cx={FACE.cx}
      cy={FACE.cy}
      rx={FACE.rx + 2.2}
      ry={FACE.ry + 2.2}
      fill="none"
      stroke="#cdb594"
      strokeWidth={0.9}
      strokeDasharray="2 2.2"
    />

    {/* face, with the hood casting a soft shadow at the top */}
    <ellipse
      cx={FACE.cx}
      cy={FACE.cy}
      rx={FACE.rx}
      ry={FACE.ry}
      fill="url(#bo-face)"
    />
    <g clipPath="url(#bo-clip-face)">
      <ellipse
        cx={0}
        cy={-76}
        rx={26}
        ry={9}
        fill="#9c7656"
        opacity={0.4}
        filter="url(#bo-blur-m)"
      />
    </g>

    {/* blush */}
    <ellipse
      cx={-14.5}
      cy={-47.5}
      rx={5}
      ry={3}
      fill="#ff8fae"
      opacity={0.75}
      filter="url(#bo-blur-s)"
    />
    <ellipse
      cx={14.5}
      cy={-47.5}
      rx={5}
      ry={3}
      fill="#ff8fae"
      opacity={0.75}
      filter="url(#bo-blur-s)"
    />

    {/* eyes: big, glossy, they blink */}
    <g className="bo-blink">
      <ellipse cx={-9.5} cy={-55} rx={4.6} ry={5.9} fill="url(#bo-eye)" />
      <ellipse cx={9.5} cy={-55} rx={4.6} ry={5.9} fill="url(#bo-eye)" />
      <circle cx={-7.9} cy={-57.4} r={1.9} fill="#fff" />
      <circle cx={11.1} cy={-57.4} r={1.9} fill="#fff" />
      <circle cx={-11} cy={-52.6} r={0.9} fill="#fff" opacity={0.85} />
      <circle cx={8} cy={-52.6} r={0.9} fill="#fff" opacity={0.85} />
    </g>
    <path
      d="M-13.5 -64.2 q3.6 -2.2 7.2 -0.4 M6.3 -64.6 q3.6 -1.8 7.2 0.4"
      stroke="#7a5f4c"
      strokeWidth={1.3}
      strokeLinecap="round"
      fill="none"
    />

    {/* open smile (hidden while he hushes) */}
    <g data-pose="smile" className="bo-pose">
      <path
        d="M-4 -47.6 Q0 -42 4 -47.6 Z"
        fill="#5a2438"
        strokeLinejoin="round"
        stroke="#5a2438"
        strokeWidth={0.8}
      />
      <path
        d="M-2.2 -44.8 Q0 -43.2 2.2 -44.8 Q0 -46.2 -2.2 -44.8 Z"
        fill="#f2829f"
      />
    </g>

    {/* drawstrings */}
    <path
      d="M-6.5 -33.8 q-1 4 -1.6 8.5 M6.5 -33.8 q1 4 1.6 8.5"
      stroke="#fffaf2"
      strokeWidth={1.8}
      strokeLinecap="round"
      fill="none"
    />
    <rect x={-10.2} y={-26.5} width={4.2} height={6} rx={2} fill="#e0337a" />
    <rect x={6} y={-26.5} width={4.2} height={6} rx={2} fill="#e0337a" />

    {/* left mitten resting, right mitten waves */}
    <g data-pose="rest" className="bo-pose">
      <Mitten side={-1} />
    </g>
    <g data-pose="arm" className="bo-pose">
      <g data-pivot="arm" data-origin="30 -42">
        <Mitten side={1} />
      </g>
    </g>

    {/* hush: pursed lips, one finger up against them (SigiloIA card) */}
    <g data-pose="hush" className="bo-pose" opacity={0}>
      <ellipse cx={0} cy={-45.6} rx={2.2} ry={1.8} fill="#5a2438" />
      <path
        d="M22 -38 Q14 -30 7 -33"
        stroke="url(#bo-limb)"
        strokeWidth={11}
        strokeLinecap="round"
        fill="none"
      />
      <rect x={-1} y={-41} width={14} height={14} rx={7} fill="url(#bo-limb)" />
      <rect
        x={-1.2}
        y={-49.5}
        width={5.4}
        height={11.5}
        rx={2.7}
        fill="url(#bo-limb)"
        stroke="#e9b9a6"
        strokeWidth={0.6}
      />
    </g>

    {/* note: he writes in a small teal notebook (Velko card: learn it once) */}
    <g data-pose="note" className="bo-pose" opacity={0}>
      <path
        d="M-31 -40 Q-26 -30 -18 -29"
        stroke="url(#bo-limb)"
        strokeWidth={11}
        strokeLinecap="round"
        fill="none"
      />
      <g transform="rotate(-8 -2 -27)">
        <rect x={-17} y={-38} width={30} height={22} rx={3} fill="#139c95" />
        <rect x={-15} y={-36.5} width={26} height={19} rx={2} fill="#fffaf2" />
        <path
          d="M-12 -32 h18 M-12 -27.5 h13 M-12 -23 h16"
          stroke="#a9bccb"
          strokeWidth={1.3}
          strokeLinecap="round"
        />
      </g>
      <rect
        x={-23}
        y={-35}
        width={13}
        height={13}
        rx={6.5}
        fill="url(#bo-limb)"
      />
      <path
        d="M31 -40 Q24 -30 15 -27"
        stroke="url(#bo-limb)"
        strokeWidth={11}
        strokeLinecap="round"
        fill="none"
      />
      <g transform="rotate(38 7 -25)">
        <rect x={5.4} y={-36} width={3.4} height={13} rx={1} fill="#f2b84b" />
        <path d="M5.4 -23 h3.4 l-1.7 3.4 Z" fill="#5a2438" />
      </g>
      <rect
        x={9}
        y={-33}
        width={13}
        height={13}
        rx={6.5}
        fill="url(#bo-limb)"
      />
    </g>
  </g>
);
