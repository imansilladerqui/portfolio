"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Locale, Portfolio } from "@/types/portfolio";

interface SiteNavProps {
  items: Portfolio["navigation"];
  labels: Portfolio["a11y"];
  locale: Locale;
}

const LanguageSwitcher = ({
  locale,
  label,
  hash,
}: {
  locale: Locale;
  label: string;
  hash: string;
}) => (
  <div
    aria-label={label}
    className="flex items-center gap-1 border-l border-line pl-4 font-mono text-[11px]"
  >
    {(["en", "es"] as const).map((language) => (
      <Link
        key={language}
        href={`/${language}${hash}`}
        hrefLang={language}
        lang={language}
        aria-current={locale === language ? "page" : undefined}
        className="rounded-sm px-1.5 py-1 text-muted transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal aria-[current=page]:bg-surface aria-[current=page]:text-teal"
      >
        {language.toUpperCase()}
      </Link>
    ))}
  </div>
);

export const SiteNav = ({ items, labels, locale }: SiteNavProps) => {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const [hash, setHash] = useState("");

  useEffect(() => {
    const updateHash = () => setHash(window.location.hash);
    updateHash();
    window.addEventListener("hashchange", updateHash);
    return () => window.removeEventListener("hashchange", updateHash);
  }, []);

  const closeMenu = () => detailsRef.current?.removeAttribute("open");

  return (
    <nav
      aria-label={labels.mainNavigation}
      className="relative z-20 mx-auto flex max-w-6xl items-center justify-between px-6 py-6 sm:px-12"
    >
      <a
        href="#top"
        className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
        aria-label={labels.backToTop}
      >
        <Image
          src="/imd-logo.png"
          alt=""
          width={82}
          height={40}
          priority
          className="h-auto w-[74px] sm:w-[82px]"
        />
      </a>
      <div className="hidden items-center gap-5 font-mono text-xs text-muted md:flex">
        {items.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
          >
            {item.label}
          </a>
        ))}
        <LanguageSwitcher
          locale={locale}
          label={labels.languageSwitcher}
          hash={hash}
        />
      </div>
      <div className="flex items-center gap-3 md:hidden">
        <LanguageSwitcher
          locale={locale}
          label={labels.languageSwitcher}
          hash={hash}
        />
        <details ref={detailsRef} className="relative">
          <summary className="flex min-h-11 cursor-pointer list-none items-center rounded-sm border border-line px-3 py-2 font-mono text-xs text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal">
            {labels.menu}
          </summary>
          <div className="absolute top-[calc(100%+0.5rem)] right-0 flex min-w-44 flex-col rounded-sm border border-line bg-background/95 p-2 shadow-xl backdrop-blur">
            {items.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                className="rounded-sm px-3 py-2.5 font-mono text-xs text-muted transition-colors hover:bg-surface hover:text-primary focus-visible:outline-2 focus-visible:outline-teal"
              >
                {item.label}
              </a>
            ))}
          </div>
        </details>
      </div>
    </nav>
  );
};
