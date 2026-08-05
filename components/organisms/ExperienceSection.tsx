import { SectionHeading } from "@/components/atoms/SectionHeading";
import { ExperienceItem } from "@/components/molecules/ExperienceItem";
import type { Experience, SectionHeading as Heading } from "@/types/portfolio";

export const ExperienceSection = ({
  heading,
  experience,
}: {
  heading: Heading;
  experience: Experience[];
}) => {
  return (
    <section
      id="experience"
      className="section-shell scroll-mt-6"
      aria-labelledby="experience-title"
    >
      <SectionHeading
        id="experience-title"
        number={heading.sectionNumber}
        title={heading.title}
      />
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
