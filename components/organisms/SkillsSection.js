import { SectionHeading } from "@/components/atoms/SectionHeading";
import { SkillCard } from "@/components/molecules/SkillCard";

export const SkillsSection = ({ heading, skills }) => {
  return (
    <section id="skills" className="section-shell scroll-mt-6">
      <SectionHeading number={heading.sectionNumber} title={heading.title} />
      <div className="grid gap-8 sm:grid-cols-3">
        {skills.map((skill) => (
          <SkillCard key={skill.group} skill={skill} />
        ))}
      </div>
    </section>
  );
};
