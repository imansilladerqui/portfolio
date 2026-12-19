"use client";

import { useEffect } from "react";
import { parseTrackData, trackEvent, trackOnce } from "@/lib/analytics";

/**
 * Sends analytics for any element marked with `data-track` (clicks, by
 * delegation) or `data-track-view` (first time at least 40% of it is visible).
 */
export const AnalyticsListener = () => {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const el = target?.closest<HTMLElement | SVGElement>("[data-track]");
      if (!el) return;
      const parsed = parseTrackData({ ...el.dataset });
      if (parsed) trackEvent(parsed.name, parsed.props);
    };
    document.addEventListener("click", onClick, { capture: true });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = (entry.target as HTMLElement).dataset.trackView;
          if (id) trackOnce(`view:${id}`, "section_view", { section: id });
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.4 },
    );
    document
      .querySelectorAll<HTMLElement>("[data-track-view]")
      .forEach((el) => observer.observe(el));

    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      observer.disconnect();
    };
  }, []);

  return null;
};
