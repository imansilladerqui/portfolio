import { SectionHeading } from "@/components/atoms/SectionHeading";
import { ExperienceItem } from "@/components/molecules/ExperienceItem";

export const ExperienceSection = ({ heading, experience }) => {
  return (
    <section id="experience" className="section-shell scroll-mt-6">
      <SectionHeading number={heading.sectionNumber} title={heading.title} />
      <div>
        {experience.map((item, index) => (
          <ExperienceItem
            key={item.company}
            item={item}
            isLast={index === experience.length - 1}
          />
        ))}
      </div>
    </section>
  );
};
