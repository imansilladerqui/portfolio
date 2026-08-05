import { SignalMap } from "@/components/atoms/SignalMap";
import { Tag } from "@/components/atoms/Tag";
import type { Skill } from "@/types/portfolio";

export const SkillCard = ({ skill }: { skill: Skill }) => {
  return (
    <article className="rounded-md border border-line bg-surface p-6">
      <h3 className="mb-4 font-mono text-xs tracking-[0.1em] text-teal">
        {skill.group}
      </h3>
      <div className="mb-5 opacity-80">
        <SignalMap pattern={skill.signal} width={180} height={46} delay={0.1} />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {skill.items.map((item) => (
          <Tag key={item} bodyFont>
            {item}
          </Tag>
        ))}
      </div>
    </article>
  );
};
