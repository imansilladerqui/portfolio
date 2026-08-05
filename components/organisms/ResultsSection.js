import { SectionHeading } from "@/components/atoms/SectionHeading";

export const ResultsSection = ({ results }) => {
  return (
    <section className="section-shell">
      <SectionHeading number={results.sectionNumber} title={results.title} />
      <ol className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
        {results.items.map((result, index) => (
          <li key={result} className="flex items-start gap-4">
            <span className="min-w-[22px] font-mono text-xs text-faint">
              {String(index + 1).padStart(2, "0")}
            </span>
            <p className="text-[15px] leading-[1.6] text-copy">{result}</p>
          </li>
        ))}
      </ol>
    </section>
  );
};
