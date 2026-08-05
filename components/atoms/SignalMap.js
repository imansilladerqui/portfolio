"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";

const patterns = {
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

export const SignalMap = ({
  pattern = "network",
  width = 220,
  height = 54,
  color = "var(--teal)",
  delay = 0,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const gradientId = `signal-${useId().replaceAll(":", "")}`;
  const map = patterns[pattern] ?? patterns.network;
  const inset = 8;
  const point = ([x, y]) => [
    inset + x * (width - inset * 2),
    inset + y * (height - inset * 2),
  ];

  return (
    <svg
      aria-hidden="true"
      className="block h-auto max-w-full overflow-visible"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" x2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.12" />
          <stop offset="0.5" stopColor={color} stopOpacity="0.85" />
          <stop offset="1" stopColor={color} stopOpacity="0.2" />
        </linearGradient>
      </defs>

      {map.edges.map(([from, to], index) => {
        const [x1, y1] = point(map.nodes[from]);
        const [x2, y2] = point(map.nodes[to]);

        return (
          <motion.line
            key={`${from}-${to}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={`url(#${gradientId})`}
            strokeWidth="1"
            initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.7, delay: delay + index * 0.045 }}
          />
        );
      })}

      {map.nodes.map((node, index) => {
        const [cx, cy] = point(node);
        const radius = node[2];

        return (
          <g key={`${cx}-${cy}`}>
            {radius >= 3 && (
              <motion.circle
                cx={cx}
                cy={cy}
                r={radius + 5}
                fill="none"
                stroke={color}
                strokeWidth="0.75"
                initial={
                  shouldReduceMotion ? false : { scale: 0.4, opacity: 0 }
                }
                animate={
                  shouldReduceMotion
                    ? { scale: 1, opacity: 0.2 }
                    : { scale: [0.7, 1.25, 0.7], opacity: [0.35, 0, 0.35] }
                }
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : {
                        duration: 2.8,
                        delay: delay + index * 0.12,
                        repeat: Number.POSITIVE_INFINITY,
                      }
                }
                style={{ transformOrigin: `${cx}px ${cy}px` }}
              />
            )}
            <motion.circle
              cx={cx}
              cy={cy}
              r={radius}
              fill={color}
              initial={shouldReduceMotion ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: radius >= 3 ? 1 : 0.72 }}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 18,
                delay: delay + 0.15 + index * 0.06,
              }}
              style={{ transformOrigin: `${cx}px ${cy}px` }}
            />
          </g>
        );
      })}
    </svg>
  );
};
