/**
 * One place for every analytics event the site sends to Vercel Web Analytics.
 *
 * Markup opts in declaratively: `data-track="cta_click"` plus any
 * `data-track-<prop>="value"` attributes; `AnalyticsListener` picks up clicks
 * by delegation. Sections with `data-track-view="<id>"` report when seen.
 * Story progress (floors reached, story finished) is sent from the story.
 *
 * Every event goes to two places:
 * - Vercel Web Analytics (`track`). Custom events need a Pro or Enterprise
 *   plan; on Hobby they are dropped server side.
 * - Google: `gtag('event', …)` when GA4 is loaded directly, otherwise a push
 *   to `dataLayer` (`{ event, ...props }`) for Google Tag Manager to route.
 */
import { track } from "@vercel/analytics";

export const EVENT_NAMES = [
  "cta_click",
  "nav_click",
  "floor_jump",
  "contact_click",
  "section_view",
  "story_start",
  "story_milestone",
  "story_complete",
] as const;

export type EventName = (typeof EVENT_NAMES)[number];
export type EventProps = Record<string, string | number | boolean>;

export const isEventName = (value: unknown): value is EventName =>
  typeof value === "string" &&
  (EVENT_NAMES as readonly string[]).includes(value);

type GoogleWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

export const sendToGoogle = (name: EventName, props: EventProps) => {
  if (typeof window === "undefined") return;
  const w = window as GoogleWindow;
  if (typeof w.gtag === "function") {
    w.gtag("event", name, props);
  } else if (Array.isArray(w.dataLayer)) {
    w.dataLayer.push({ event: name, ...props });
  }
};

export const trackEvent = (name: EventName, props: EventProps = {}) => {
  try {
    track(name, props);
  } catch {
    // Analytics must never break the page.
  }
  try {
    sendToGoogle(name, props);
  } catch {
    // Same for Google.
  }
};

const sent = new Set<string>();

/** Sends an event only the first time `key` is seen in this page view. */
export const trackOnce = (
  key: string,
  name: EventName,
  props: EventProps = {},
) => {
  if (sent.has(key)) return false;
  sent.add(key);
  trackEvent(name, props);
  return true;
};

/** For tests. */
export const resetTrackOnce = () => sent.clear();

const PREFIX = "track";

/**
 * Turns an element's dataset into an event: `data-track` is the name and every
 * other `data-track-*` attribute (except `data-track-view`) becomes a property.
 */
export const parseTrackData = (
  dataset: Record<string, string | undefined>,
): { name: EventName; props: EventProps } | null => {
  const name = dataset[PREFIX];
  if (!isEventName(name)) return null;
  const props: EventProps = {};
  for (const [key, value] of Object.entries(dataset)) {
    if (!key.startsWith(PREFIX) || key === PREFIX || key === "trackView")
      continue;
    if (value === undefined) continue;
    const prop = key.slice(PREFIX.length);
    props[prop.charAt(0).toLowerCase() + prop.slice(1)] = value;
  }
  return { name, props };
};
