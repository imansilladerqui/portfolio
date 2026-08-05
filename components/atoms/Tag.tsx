import type { ReactNode } from "react";

interface TagProps {
  children: ReactNode;
  bodyFont?: boolean;
}

export const Tag = ({ children, bodyFont = false }: TagProps) => {
  return (
    <span
      className={`inline-block rounded-sm border border-line px-2.5 py-1 text-xs text-muted ${
        bodyFont ? "font-sans" : "font-mono tracking-[0.02em]"
      }`}
    >
      {children}
    </span>
  );
};
