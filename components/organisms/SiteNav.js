export const SiteNav = ({ initials, items, labels }) => {
  return (
    <nav
      aria-label={labels.mainNavigation}
      className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6 sm:px-12"
    >
      <a
        href="#top"
        className="font-mono text-[13px] tracking-[0.05em] text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
        aria-label={labels.backToTop}
      >
        {initials}
      </a>
      <div className="hidden gap-6 font-mono text-xs text-muted sm:flex">
        {items.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="cursor-default transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
          >
            {item.label}
          </a>
        ))}
      </div>
    </nav>
  );
};
