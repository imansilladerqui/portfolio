/**
 * The career building, drawn as a cutaway dollhouse in oblique projection.
 * One floor per job (see Floors.tsx); the roof carries the IMD sign. Light
 * comes from the top left, like the character.
 */
import { FloorRooms } from "@/components/atoms/Floors";
import {
  FLOORS,
  GROUND,
  ROOF,
  ROOM_L,
  ROOM_R,
  SHAFT_X,
  SLAB,
  floorY,
} from "@/components/atoms/geometry";

export {
  FLOORS,
  FLOOR_H,
  GROUND,
  ROOF,
  ROOM_L,
  ROOM_R,
  SHAFT_X,
  feetY,
  floorY,
} from "@/components/atoms/geometry";

const Roof = () => {
  const y = ROOF;
  return (
    <g>
      {/* rooftop sign with the IMD logo */}
      <rect x={430} y={y - 70} width={10} height={70} fill="#6b6478" />
      <rect x={680} y={y - 70} width={10} height={70} fill="#6b6478" />
      <path
        d={`M435 ${y - 4} L685 ${y - 66} M435 ${y - 66} L685 ${y - 4}`}
        stroke="#6b6478"
        strokeWidth={3}
      />
      <rect
        x={406}
        y={y - 214}
        width={316}
        height={150}
        rx={22}
        fill="#3a2f55"
      />
      {/* the sign is clickable too: it takes you to the roof */}
      <g data-jump="sigilo" className="logo-link">
        <title>Roof</title>
        <rect
          x={400}
          y={y - 220}
          width={316}
          height={150}
          rx={22}
          fill="#fff8f2"
        />
        <rect
          x={410}
          y={y - 210}
          width={296}
          height={130}
          rx={16}
          fill="none"
          stroke="#f1dfc8"
          strokeWidth={2}
        />
        <rect
          x={420}
          y={y - 206}
          width={276}
          height={122}
          rx={10}
          fill="#1b2836"
        />
        <image
          href="/imd-logo.png"
          x={430}
          y={y - 200}
          width={256}
          height={110}
          preserveAspectRatio="xMidYMid meet"
        />
      </g>
      {/* water tank */}
      <rect x={176} y={y - 96} width={70} height={70} rx={10} fill="#c9b79f" />
      <ellipse cx={211} cy={y - 96} rx={35} ry={9} fill="#ddcdb7" />
      <rect x={184} y={y - 28} width={6} height={28} fill="#8f8070" />
      <rect x={232} y={y - 28} width={6} height={28} fill="#8f8070" />
      {/* parapet */}
      <rect
        x={ROOM_L - 26}
        y={y - 26}
        width={ROOM_R - ROOM_L + 36}
        height={26}
        rx={4}
        fill="#e6d2b9"
      />
      <rect
        x={ROOM_L - 26}
        y={y - 26}
        width={ROOM_R - ROOM_L + 36}
        height={6}
        rx={3}
        fill="#f5e7d5"
      />
    </g>
  );
};

/** Distant skyline behind the building. */
export const Skyline = () => (
  <g fill="#ffffff" opacity={0.35}>
    {[
      [-700, 520],
      [-610, 760],
      [-520, 430],
      [-440, 900],
      [-350, 600],
      [-270, 380],
      [-180, 700],
      [1000, 640],
      [1090, 980],
      [1180, 520],
      [1270, 820],
      [1360, 460],
      [1450, 700],
    ].map(([x, h]) => (
      <rect key={x} x={x} y={GROUND - h} width={78} height={h} rx={4} />
    ))}
  </g>
);

export const BuildingScene = () => (
  <g>
    {/* street */}
    <rect x={-1200} y={GROUND} width={3600} height={34} fill="#d8ccbe" />
    <rect x={-1200} y={GROUND} width={3600} height={5} fill="#ece3d8" />
    <rect x={-1200} y={GROUND + 34} width={3600} height={400} fill="#4a4757" />
    {[...Array(24)].map((_, i) => (
      <rect
        key={i}
        x={-1180 + i * 150}
        y={GROUND + 92}
        width={70}
        height={7}
        rx={3}
        fill="#f3ead9"
        opacity={0.7}
      />
    ))}

    <FloorRooms />

    {/* slabs and columns */}
    {[...Array(FLOORS + 1)].map((_, i) => (
      <g key={i}>
        <rect
          x={ROOM_L - 26}
          y={floorY(i)}
          width={ROOM_R - ROOM_L + 36}
          height={SLAB}
          fill="#e6d2b9"
        />
        <rect
          x={ROOM_L - 26}
          y={floorY(i)}
          width={ROOM_R - ROOM_L + 36}
          height={4}
          fill="#f5e7d5"
        />
      </g>
    ))}
    <rect
      x={ROOM_L - 26}
      y={ROOF}
      width={26}
      height={GROUND - ROOF}
      fill="#dcc6aa"
    />
    <rect
      x={ROOM_R}
      y={ROOF}
      width={10}
      height={GROUND - ROOF}
      fill="#d2bb9d"
    />

    {/* glass elevator shaft */}
    <rect
      x={SHAFT_X - 50}
      y={ROOF - 60}
      width={100}
      height={GROUND - ROOF + 60}
      fill="#cfe9f3"
      opacity={0.45}
    />
    <rect
      x={SHAFT_X - 50}
      y={ROOF - 60}
      width={100}
      height={GROUND - ROOF + 60}
      fill="none"
      stroke="#8aa3b2"
      strokeWidth={4}
    />
    {[...Array(FLOORS + 1)].map((_, i) => (
      <rect
        key={i}
        x={SHAFT_X - 50}
        y={floorY(i) - 2}
        width={100}
        height={6}
        fill="#8aa3b2"
      />
    ))}
    <rect
      x={SHAFT_X - 60}
      y={ROOF - 74}
      width={120}
      height={16}
      rx={4}
      fill="#6f8796"
    />
    <line
      x1={SHAFT_X - 14}
      y1={ROOF - 58}
      x2={SHAFT_X - 14}
      y2={GROUND}
      stroke="#5f7684"
      strokeWidth={1.5}
    />
    <line
      x1={SHAFT_X + 14}
      y1={ROOF - 58}
      x2={SHAFT_X + 14}
      y2={GROUND}
      stroke="#5f7684"
      strokeWidth={1.5}
    />

    <Roof />
  </g>
);

/** Elevator cabin, drawn with its floor at (0, 0). */
export const Cabin = () => (
  <g>
    <rect
      x={-44}
      y={-150}
      width={88}
      height={150}
      rx={6}
      fill="#fbf6ee"
      opacity={0.92}
    />
    <rect
      x={-44}
      y={-150}
      width={88}
      height={150}
      rx={6}
      fill="none"
      stroke="#b49c7c"
      strokeWidth={3}
    />
    <rect x={-44} y={-150} width={88} height={14} rx={6} fill="#b49c7c" />
    <circle cx={0} cy={-143} r={3} fill="#ffd84a" />
    <rect x={-40} y={-6} width={80} height={6} fill="#d9c6aa" />
  </g>
);
