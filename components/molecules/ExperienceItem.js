"use client";

import { useEffect, useRef, useState } from "react";
import { SignalMap } from "@/components/atoms/SignalMap";
import { Tag } from "@/components/atoms/Tag";

const useInView = (threshold = 0.15) => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, isVisible];
};

export const ExperienceItem = ({ item, isLast }) => {
  const [ref, isVisible] = useInView();

  return (
    <article
      ref={ref}
      className={`relative pl-10 sm:pl-14 ${isLast ? "" : "pb-14"}`}
    >
      {!isLast && (
        <span
          aria-hidden="true"
          className="absolute top-3 bottom-0 left-[7px] w-px bg-line sm:left-[11px]"
        />
      )}
      <span
        aria-hidden="true"
        className={`absolute top-1.5 left-0 size-[15px] rounded-full border-2 bg-background transition-colors duration-500 sm:left-1 ${
          isVisible ? "border-teal" : "border-faint"
        }`}
      />

      <div
        className={`transition-all duration-600 motion-reduce:transform-none motion-reduce:opacity-100 ${
          isVisible ? "translate-y-0 opacity-100" : "translate-y-3.5 opacity-0"
        }`}
      >
        <div className="mb-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="font-display text-xl font-semibold text-primary">
            {item.role}
          </h3>
          <span className="font-mono text-xs text-teal">{item.period}</span>
        </div>
        <p className="mb-3 text-[15px] text-muted">{item.company}</p>
        <div className="mb-4 opacity-85">
          {isVisible && (
            <SignalMap
              pattern={item.signal}
              width={220}
              height={54}
              color={item.signal === "network" ? "var(--coral)" : "var(--teal)"}
              delay={0.15}
            />
          )}
        </div>
        <p className="mb-3 max-w-2xl text-[14.5px] leading-[1.65] text-muted">
          {item.summary}
        </p>
        <ul className="max-w-2xl space-y-1.5">
          {item.bullets.map((bullet) => (
            <li
              key={bullet}
              className="flex gap-2 text-[13.5px] leading-[1.6] text-secondary"
            >
              <span aria-hidden="true" className="font-mono text-xs text-teal">
                ▸
              </span>
              <span>{bullet}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3">
          <Tag>{item.tag}</Tag>
        </div>
      </div>
    </article>
  );
};
