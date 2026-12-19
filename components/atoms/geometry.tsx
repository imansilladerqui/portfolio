import type { ReactNode } from "react";

/** Shared geometry of the building, in world units (y grows down). */
export const FLOOR_H = 240;
export const GROUND = 1500;
export const ROOM_L = 100;
export const ROOM_R = 820;
export const SHAFT_X = 880;
export const FLOORS = 6;
export const DX = 46;
export const DY = -28;
export const SLAB = 22;

export const floorY = (floor: number) => GROUND - floor * FLOOR_H;
/** Where feet rest: half way into the room's depth. */
export const feetY = (floor: number) => floorY(floor) - 14;
export const ROOF = floorY(FLOORS);

export const pts = (list: Array<[number, number]>) =>
  list.map(([x, y]) => `${x},${y}`).join(" ");

interface RoomProps {
  floor: number;
  wall: string;
  side: string;
  ground: string;
  groundEdge: string;
  children?: ReactNode;
}

export const Room = ({
  floor,
  wall,
  side,
  ground,
  groundEdge,
  children,
}: RoomProps) => {
  const y = floorY(floor);
  const top = y - FLOOR_H + SLAB;
  return (
    <g>
      <rect
        x={ROOM_L + DX}
        y={top}
        width={ROOM_R - ROOM_L - DX}
        height={y + DY - top}
        fill={wall}
      />
      <polygon
        points={pts([
          [ROOM_L, top],
          [ROOM_L + DX, top],
          [ROOM_L + DX, y + DY],
          [ROOM_L, y],
        ])}
        fill={side}
      />
      <polygon
        points={pts([
          [ROOM_L, y],
          [ROOM_R, y],
          [ROOM_R, y + DY],
          [ROOM_L + DX, y + DY],
        ])}
        fill={ground}
      />
      <rect
        x={ROOM_L + DX}
        y={y + DY - 6}
        width={ROOM_R - ROOM_L - DX}
        height={6}
        fill={groundEdge}
        opacity={0.5}
      />
      <rect
        x={ROOM_L + DX}
        y={top}
        width={ROOM_R - ROOM_L - DX}
        height={26}
        fill="#000"
        opacity={0.08}
      />
      {children}
    </g>
  );
};

export const Envelope = ({
  x,
  y,
  r = 0,
}: {
  x: number;
  y: number;
  r?: number;
}) => (
  <g transform={`rotate(${r} ${x + 8} ${y + 5})`}>
    <rect x={x} y={y} width={16} height={11} rx={2} fill="#fff" />
    <path
      d={`M${x + 1} ${y + 1} l7 5.4 l7 -5.4`}
      stroke="#e0337a"
      strokeWidth={1.3}
      fill="none"
    />
  </g>
);
