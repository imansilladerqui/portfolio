export const SectionHeading = ({ number, title }) => {
  return (
    <div className="mb-10 flex items-baseline gap-3">
      <span className="font-mono text-[13px] text-faint">{number}</span>
      <h2 className="font-display text-[28px] font-semibold tracking-[-0.01em] text-primary">
        {title}
      </h2>
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
    </div>
  );
};
