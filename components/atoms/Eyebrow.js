export const Eyebrow = ({ children, className = "" }) => {
  return (
    <p
      className={`font-mono text-xs tracking-[0.18em] text-teal uppercase ${className}`}
    >
      {children}
    </p>
  );
};
