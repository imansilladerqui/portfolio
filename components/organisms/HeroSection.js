import { ArrowDown } from "lucide-react";
import { Eyebrow } from "@/components/atoms/Eyebrow";
import { SignalMap } from "@/components/atoms/SignalMap";
import { Tag } from "@/components/atoms/Tag";

export const HeroSection = ({ identity, hero }) => {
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
        <span className="text-teal">{identity.highlightedName}</span>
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
      <a
        href="#about"
        className="mt-14 inline-flex cursor-default items-center gap-2 font-mono text-[11px] text-faint transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
      >
        <ArrowDown aria-hidden="true" className="scroll-arrow size-3.5" />
        {hero.scrollLabel}
      </a>
    </header>
  );
};
