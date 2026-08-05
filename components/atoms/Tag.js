export const Tag = ({ children, bodyFont = false }) => {
  return (
    <span
      className={`inline-block cursor-default rounded-sm border border-line px-2.5 py-1 text-xs text-muted transition-colors duration-200 hover:border-teal hover:bg-teal/5 hover:text-teal ${
        bodyFont ? "font-sans" : "font-mono tracking-[0.02em]"
      }`}
    >
      {children}
    </span>
  );
};
