import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const track = vi.fn();
vi.mock("@vercel/analytics", () => ({
  track: (...args: unknown[]) => track(...args),
}));

const {
  EVENT_NAMES,
  isEventName,
  parseTrackData,
  resetTrackOnce,
  sendToGoogle,
  trackEvent,
  trackOnce,
} = await import("./analytics");

type TestWindow = {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

beforeEach(() => {
  track.mockReset();
  resetTrackOnce();
  vi.stubGlobal("window", {} as TestWindow);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("isEventName", () => {
  it("accepts every declared event and nothing else", () => {
    EVENT_NAMES.forEach((name) => expect(isEventName(name)).toBe(true));
    expect(isEventName("random")).toBe(false);
    expect(isEventName(undefined)).toBe(false);
    expect(isEventName(42)).toBe(false);
  });

  it("uses snake_case names that GA4 accepts (≤ 40 chars)", () => {
    EVENT_NAMES.forEach((name) => {
      expect(name).toMatch(/^[a-z][a-z_]*$/);
      expect(name.length).toBeLessThanOrEqual(40);
    });
  });
});

describe("trackEvent", () => {
  it("sends to Vercel", () => {
    trackEvent("cta_click", { cta: "contact" });
    expect(track).toHaveBeenCalledWith("cta_click", { cta: "contact" });
  });

  it("pushes to the GTM dataLayer when there is no gtag", () => {
    const w = { dataLayer: [] as unknown[] };
    vi.stubGlobal("window", w);
    trackEvent("nav_click", { target: "about" });
    expect(w.dataLayer).toEqual([{ event: "nav_click", target: "about" }]);
  });

  it("prefers gtag when GA4 is loaded directly", () => {
    const gtag = vi.fn();
    const w = { dataLayer: [] as unknown[], gtag };
    vi.stubGlobal("window", w);
    trackEvent("story_start");
    expect(gtag).toHaveBeenCalledWith("event", "story_start", {});
    expect(w.dataLayer).toEqual([]);
  });

  it("does nothing for Google when neither is loaded", () => {
    expect(() => sendToGoogle("story_start", {})).not.toThrow();
  });

  it("never throws, even if both providers fail", () => {
    track.mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.stubGlobal("window", {
      gtag: () => {
        throw new Error("blocked");
      },
    });
    expect(() => trackEvent("story_complete")).not.toThrow();
  });
});

describe("trackOnce", () => {
  it("sends a key only once per page view", () => {
    expect(trackOnce("a", "story_milestone", { floor: "idb" })).toBe(true);
    expect(trackOnce("a", "story_milestone", { floor: "idb" })).toBe(false);
    expect(trackOnce("b", "story_milestone", { floor: "warner" })).toBe(true);
    expect(track).toHaveBeenCalledTimes(2);
  });

  it("can be reset", () => {
    trackOnce("a", "story_start");
    resetTrackOnce();
    expect(trackOnce("a", "story_start")).toBe(true);
  });
});

describe("parseTrackData", () => {
  it("reads the name and camel-cased props", () => {
    expect(
      parseTrackData({
        track: "cta_click",
        trackCta: "contact",
        trackPlacement: "story_intro",
      }),
    ).toEqual({
      name: "cta_click",
      props: { cta: "contact", placement: "story_intro" },
    });
  });

  it("ignores unrelated data attributes, undefined values and the view marker", () => {
    expect(
      parseTrackData({
        track: "contact_click",
        trackChannel: "github",
        trackView: "contact",
        trackEmpty: undefined,
        other: "x",
      }),
    ).toEqual({ name: "contact_click", props: { channel: "github" } });
  });

  it("rejects unknown or missing names", () => {
    expect(parseTrackData({ track: "nope" })).toBeNull();
    expect(parseTrackData({})).toBeNull();
  });
});
