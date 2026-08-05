import { SectionHeading } from "@/components/atoms/SectionHeading";
import { SkillCard } from "@/components/molecules/SkillCard";
import type { SectionHeading as Heading, Skill } from "@/types/portfolio";

export const SkillsSection = ({
  heading,
  skills,
}: {
  heading: Heading;
  skills: Skill[];
}) => {
  return (
    <section
      id="skills"
      className="section-shell scroll-mt-6"
      aria-labelledby="skills-title"
    >
      <SectionHeading
        id="skills-title"
        number={heading.sectionNumber}
        title={heading.title}
      />
      <div className="grid gap-8 sm:grid-cols-3">
        {skills.map((skill) => (
          <SkillCard key={skill.group} skill={skill} />
        ))}
      </div>
    </section>
  );
};
