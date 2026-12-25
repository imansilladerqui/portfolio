import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Bolita } from "@/components/atoms/Characters";

const FONT = "var(--font-space-grotesk), sans-serif";

/**
 * Error and 404 screens, told inside the building: Bolita in the elevator,
 * either stuck between floors (error) or at a floor that doesn't exist (404).
 */
export const LostFloor = ({
  code,
  stuck = false,
  title,
  text,
  action,
}: {
  /** Shown on the elevator's floor indicator. */
  code: string;
  /** Error: the cabin hangs crooked between floors. */
  stuck?: boolean;
  title: string;
  text: string;
  /** Extra action next to "Back to the street", like "Try again". */
  action?: ReactNode;
}) => (
  <main className="relative flex min-h-svh flex-col overflow-hidden bg-[linear-gradient(180deg,#a9dcf5,#fff1e2)] lg:flex-row lg:items-center">
    <div className="absolute top-3 left-3 z-10 rounded-full bg-white/90 px-3 py-2 shadow-md sm:top-4 sm:left-4">
      <Link
        href="/"
        aria-label="Back to the street"
        className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
      >
        <Image
          src="/imd-logo-light.png"
          alt=""
          width={523}
          height={188}
          className="h-auto w-[56px]"
        />
      </Link>
    </div>

    <svg
      viewBox="0 0 400 440"
      role="img"
      aria-label={
        stuck
          ? "IMD waits in an elevator stuck between floors."
          : "IMD looks out of the elevator at a floor that doesn't exist."
      }
      className="order-first mx-auto mt-16 h-[46svh] w-auto lg:order-last lg:mt-0 lg:h-[80svh] lg:flex-1"
    >
      {/* shaft */}
      <rect
        x={130}
        y={0}
        width={140}
        height={440}
        fill="#cfe9f3"
        opacity={0.5}
      />
      <rect
        x={130}
        y={0}
        width={140}
        height={440}
        fill="none"
        stroke="#8aa3b2"
        strokeWidth={4}
      />
      <line
        x1={186}
        y1={0}
        x2={186}
        y2={440}
        stroke="#5f7684"
        strokeWidth={1.5}
      />
      <line
        x1={214}
        y1={0}
        x2={214}
        y2={440}
        stroke="#5f7684"
        strokeWidth={1.5}
      />
      {[40, 400].map((y) => (
        <rect
          key={y}
          x={60}
          y={y}
          width={280}
          height={14}
          rx={3}
          fill="#e6d2b9"
        />
      ))}

      <g transform={stuck ? "rotate(-4 200 230)" : undefined}>
        {/* floor indicator */}
        <rect x={160} y={80} width={80} height={34} rx={8} fill="#1b1530" />
        <text
          x={200}
          y={104}
          textAnchor="middle"
          fontSize={20}
          fontWeight={700}
          fill="#ff6b8f"
          fontFamily={FONT}
          className="led"
        >
          {code}
        </text>
        {/* cabin */}
        <rect
          x={144}
          y={120}
          width={112}
          height={200}
          rx={8}
          fill="#fbf6ee"
          opacity={0.95}
        />
        <rect
          x={144}
          y={120}
          width={112}
          height={200}
          rx={8}
          fill="none"
          stroke="#b49c7c"
          strokeWidth={3}
        />
        <rect x={144} y={120} width={112} height={16} rx={6} fill="#b49c7c" />
        <rect x={148} y={312} width={104} height={8} fill="#d9c6aa" />
        <g transform="translate(200 312) scale(1.3)">
          <Bolita />
        </g>
      </g>

      {stuck ? (
        <g fill="#ffd84a">
          <path d="M282 150 l8 -14 l-2 10 l8 -2 l-8 14 l2 -10 Z" />
          <path d="M108 260 l7 -12 l-2 9 l7 -2 l-7 12 l2 -9 Z" />
        </g>
      ) : (
        <g fontFamily={FONT} fontWeight={700} fill="#1b1530" opacity={0.55}>
          <text x={292} y={170} fontSize={30}>
            ?
          </text>
          <text x={96} y={230} fontSize={22}>
            ?
          </text>
        </g>
      )}
    </svg>

    <div className="relative z-10 px-4 pb-8 sm:px-10 lg:flex-1 lg:pb-0">
      <div className="w-full max-w-[440px] rounded-3xl bg-white/95 p-6 text-ink shadow-[0_20px_60px_-20px_rgba(27,21,48,0.45)] sm:p-8 lg:ml-auto">
        <p className="text-sm font-semibold text-teal-text">
          {stuck ? "Error" : "404"}
        </p>
        <h1 className="mt-2 font-display text-[clamp(1.8rem,3.4vw,2.4rem)] leading-[1.08] font-bold">
          {title}
        </h1>
        <p className="mt-4 leading-relaxed text-ink-soft">{text}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {action}
          <Link
            href="/"
            className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
          >
            Back to the street
          </Link>
        </div>
      </div>
    </div>
  </main>
);
