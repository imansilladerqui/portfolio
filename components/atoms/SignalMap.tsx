import type { CSSProperties } from "react";
import type { SignalPattern } from "@/types/portfolio";

type Node = readonly [number, number, number];
type Edge = readonly [number, number];

const patterns: Record<
  SignalPattern,
  { nodes: readonly Node[]; edges: readonly Edge[] }
> = {
  network: {
    nodes: [
      [0.05, 0.52, 3],
      [0.22, 0.25, 2],
      [0.25, 0.72, 2],
      [0.45, 0.5, 3],
      [0.64, 0.18, 2],
      [0.7, 0.72, 2],
      [0.94, 0.42, 3],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [3, 4],
      [3, 5],
      [4, 6],
      [5, 6],
    ],
  },
  hub: {
    nodes: [
      [0.08, 0.5, 2],
      [0.3, 0.2, 2],
      [0.3, 0.8, 2],
      [0.52, 0.5, 4],
      [0.75, 0.16, 2],
      [0.78, 0.76, 2],
      [0.95, 0.48, 2],
    ],
    edges: [
      [0, 3],
      [1, 3],
      [2, 3],
      [3, 4],
      [3, 5],
      [3, 6],
    ],
  },
  orbit: {
    nodes: [
      [0.05, 0.5, 2],
      [0.25, 0.22, 2],
      [0.42, 0.7, 3],
      [0.6, 0.25, 2],
      [0.76, 0.72, 2],
      [0.95, 0.42, 3],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [1, 3],
      [2, 4],
    ],
  },
  cluster: {
    nodes: [
      [0.08, 0.64, 2],
      [0.2, 0.26, 3],
      [0.36, 0.54, 2],
      [0.5, 0.18, 2],
      [0.58, 0.76, 3],
      [0.76, 0.36, 2],
      [0.93, 0.6, 2],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 2],
      [1, 3],
      [2, 4],
      [3, 5],
      [4, 5],
      [4, 6],
      [5, 6],
    ],
  },
  journey: {
    nodes: [
      [0.02, 0.55, 3],
      [0.1, 0.25, 2],
      [0.18, 0.7, 2],
      [0.28, 0.42, 4],
      [0.38, 0.68, 2],
      [0.48, 0.2, 3],
      [0.58, 0.48, 2],
      [0.67, 0.76, 3],
      [0.77, 0.3, 2],
      [0.87, 0.58, 2],
      [0.98, 0.38, 4],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [3, 4],
      [3, 5],
      [4, 6],
      [5, 6],
      [6, 7],
      [6, 8],
      [7, 9],
      [8, 9],
      [9, 10],
    ],
  },
};

interface SignalMapProps {
  pattern?: SignalPattern;
  width?: number;
  height?: number;
  color?: string;
  delay?: number;
}

export const SignalMap = ({
  pattern = "network",
  width = 220,
  height = 54,
  color = "var(--teal)",
  delay = 0,
}: SignalMapProps) => {
  const map = patterns[pattern];
  const inset = 8;
  const point = ([x, y]: Node): [number, number] => [
    inset + x * (width - inset * 2),
    inset + y * (height - inset * 2),
  ];

  return (
    <svg
      aria-hidden="true"
      className="signal-map block h-auto max-w-full overflow-visible"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ "--signal-delay": `${delay}s` } as CSSProperties}
    >
      {map.edges.map(([from, to], index) => {
        const [x1, y1] = point(map.nodes[from]);
        const [x2, y2] = point(map.nodes[to]);

        return (
          <line
            key={`${from}-${to}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={color}
            strokeOpacity={0.18 + (index % 3) * 0.16}
            strokeWidth="1"
          />
        );
      })}

      {map.nodes.map((node, index) => {
        const [cx, cy] = point(node);
        const radius = node[2];

        return (
          <g
            key={`${cx}-${cy}`}
            className="signal-node"
            style={
              {
                "--node-delay": `${delay + index * 0.18}s`,
                "--node-duration": `${5.5 + (index % 3) * 1.25}s`,
                "--node-radius": `${1.2 + (index % 3) * 0.45}px`,
                "--node-direction": index % 2 === 0 ? "normal" : "reverse",
              } as CSSProperties
            }
          >
            {radius >= 3 && (
              <circle
                className="signal-pulse"
                cx={cx}
                cy={cy}
                r={radius + 5}
                fill="none"
                stroke={color}
                strokeWidth="0.75"
                opacity="0.25"
                style={
                  {
                    "--signal-delay": `${delay + index * 0.12}s`,
                    transformOrigin: `${cx}px ${cy}px`,
                  } as CSSProperties
                }
              />
            )}
            <circle
              cx={cx}
              cy={cy}
              r={radius}
              fill={color}
              opacity={radius >= 3 ? 1 : 0.72}
            />
          </g>
        );
      })}
    </svg>
  );
};
