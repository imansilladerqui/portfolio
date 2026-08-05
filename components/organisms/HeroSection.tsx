import { Eyebrow } from "@/components/atoms/Eyebrow";
import { ArrowDownIcon } from "@/components/atoms/Icons";
import { SignalMap } from "@/components/atoms/SignalMap";
import { Tag } from "@/components/atoms/Tag";
import type { Portfolio } from "@/types/portfolio";

interface HeroSectionProps {
  identity: Portfolio["identity"];
  hero: Portfolio["hero"];
}

export const HeroSection = ({ identity, hero }: HeroSectionProps) => {
  return (
    <header
      id="top"
      className="relative z-10 mx-auto max-w-6xl scroll-mt-6 px-6 pt-10 pb-20 sm:px-12 sm:pt-16"
    >
      <Eyebrow className="mb-4">{identity.role}</Eyebrow>
      <h1 className="fade-up font-display text-[clamp(2.6rem,8vw,5.5rem)] leading-[0.98] font-bold tracking-[-0.02em] text-primary">
        {identity.nameLines.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
        <span className="brand-gradient-text">{identity.highlightedName}</span>
      </h1>

      <div className="my-8 w-full max-w-3xl overflow-hidden">
        <SignalMap pattern="journey" width={900} height={100} delay={0.2} />
        <p className="-mt-2 font-mono text-[10px] tracking-[0.15em] text-faint uppercase">
          {hero.domains}
        </p>
      </div>

      <p className="fade-up fade-delay-1 max-w-[620px] text-[1.05rem] leading-[1.7] text-muted">
        {hero.description}
      </p>
      <div className="fade-up fade-delay-2 mt-8 flex flex-wrap gap-2">
        {hero.technologies.map((technology) => (
          <Tag key={technology}>{technology}</Tag>
        ))}
      </div>
      <div className="fade-up fade-delay-2 mt-10 flex flex-wrap items-center gap-4">
        <a
          href="#contact"
          className="rounded-sm bg-brand-cyan px-5 py-3 font-mono text-xs font-semibold text-background transition-colors hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
        >
          {hero.primaryCta}
        </a>
        <a
          href="#experience"
          className="inline-flex items-center gap-2 rounded-sm px-2 py-3 font-mono text-xs text-muted transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
        >
          <ArrowDownIcon aria-hidden="true" className="scroll-arrow size-3.5" />
          {hero.secondaryCta}
        </a>
      </div>
    </header>
  );
};
