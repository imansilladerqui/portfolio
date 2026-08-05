import type { ReactNode } from "react";

interface EyebrowProps {
  children: ReactNode;
  className?: string;
}

export const Eyebrow = ({ children, className = "" }: EyebrowProps) => {
  return (
    <p
      className={`font-mono text-xs tracking-[0.18em] text-teal uppercase ${className}`}
    >
      {children}
    </p>
  );
};
