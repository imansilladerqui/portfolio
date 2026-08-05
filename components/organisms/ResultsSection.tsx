import { SectionHeading } from "@/components/atoms/SectionHeading";
import type { Portfolio } from "@/types/portfolio";

export const ResultsSection = ({
  results,
}: {
  results: Portfolio["results"];
}) => {
  return (
    <section
      id="results"
      className="section-shell scroll-mt-6"
      aria-labelledby="results-title"
    >
      <SectionHeading
        id="results-title"
        number={results.sectionNumber}
        title={results.title}
      />
      <ol className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
        {results.items.map((result, index) => (
          <li
            key={`${results.sectionNumber}-${index}`}
            className="flex items-start gap-4"
          >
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
