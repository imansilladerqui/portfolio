import { SectionHeading } from "@/components/atoms/SectionHeading";
import type { Portfolio } from "@/types/portfolio";

export const AboutSection = ({ about }: { about: Portfolio["about"] }) => {
  return (
    <section
      id="about"
      className="section-shell scroll-mt-6"
      aria-labelledby="about-title"
    >
      <SectionHeading
        id="about-title"
        number={about.sectionNumber}
        title={about.title}
      />
      <div className="grid gap-10 sm:grid-cols-5">
        <div className="space-y-4 sm:col-span-3">
          {about.paragraphs.map((paragraph, index) => (
            <p
              key={`${about.sectionNumber}-${index}`}
              className="text-base leading-[1.8] text-copy"
            >
              {paragraph}
            </p>
          ))}
        </div>
        <dl className="flex flex-col justify-between gap-6 sm:col-span-2">
          {about.stats.map((stat) => (
            <div key={stat.label} className="border-l-2 border-teal pl-4">
              <dt className="font-display text-[34px] leading-none font-bold text-primary">
                {stat.value}
              </dt>
              <dd className="mt-1 font-mono text-xs text-muted">
                {stat.label}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
