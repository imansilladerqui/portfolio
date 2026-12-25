// @vitest-environment jsdom
/**
 * The story as people use it: wheel, menu, keyboard and links. The maths is
 * tested in lib/; here the real component runs on a fake clock and a fake
 * layout (jsdom has none).
 */
import { act } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PortfolioTemplate } from "@/components/templates/PortfolioTemplate";
import { resetTrackOnce } from "@/lib/analytics";
import { portfolio } from "@/lib/content";
import { STEPS, TOTAL_VH, stepWindow, type StepId } from "@/lib/story";

const VIEW = 1000;
const HEIGHT = (TOTAL_VH / 100) * VIEW;
const RANGE = HEIGHT - VIEW;

let root: Root | undefined;
let host: HTMLElement;
let now = 0;
let frames: Map<number, FrameRequestCallback>;
let nextFrame = 1;
let reducedMotion = false;

const define = (target: object, key: string, get: () => unknown) =>
  Object.defineProperty(target, key, { configurable: true, get });

const setScroll = (y: number) => {
  const value = Math.max(0, Math.min(RANGE, y));
  define(window, "scrollY", () => value);
};

/** Runs animation frames at 60 fps for `ms`. */
const play = (ms: number) =>
  act(() => {
    for (const end = now + ms; now < end;) {
      now += 1000 / 60;
      const due = [...frames.values()];
      frames.clear();
      due.forEach((run) => run(now));
    }
  });

const mount = () => {
  const page = <PortfolioTemplate portfolio={portfolio} />;
  host.innerHTML = renderToString(page);
  act(() => {
    root = hydrateRoot(host, page);
  });
};

const card = (id: StepId) =>
  host.querySelector<HTMLElement>(`[data-card][data-step="${id}"]`)!;
const opacity = (id: StepId) => Number(card(id).style.opacity);
const floorButton = (name: RegExp) =>
  [...host.querySelectorAll<HTMLButtonElement>("nav button")].find((el) =>
    name.test(el.getAttribute("aria-label") ?? ""),
  )!;
const click = (el: Element) =>
  act(() => {
    el.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
const wheel = (target: EventTarget, deltaY: number) => {
  const event = new WheelEvent("wheel", {
    deltaY,
    bubbles: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event;
};
const at = (id: StepId) => stepWindow(id).center * RANGE;
const events = () =>
  (window as unknown as { dataLayer: Array<Record<string, unknown>> })
    .dataLayer;
const named = (name: string) => events().filter((e) => e.event === name);

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  now = 0;
  frames = new Map();
  reducedMotion = false;
  vi.stubGlobal("requestAnimationFrame", (run: FrameRequestCallback) => {
    frames.set(nextFrame, run);
    return nextFrame++;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
  vi.spyOn(performance, "now").mockImplementation(() => now);
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reducedMotion && query.includes("prefers-reduced-motion"),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("innerHeight", VIEW);
  vi.stubGlobal("innerWidth", 1440);
  vi.stubGlobal("dataLayer", []);
  vi.stubGlobal("scrollTo", (a: number | ScrollToOptions, b?: number) =>
    setScroll(typeof a === "number" ? (b ?? 0) : (a.top ?? 0)),
  );
  setScroll(0);
  const proto = HTMLElement.prototype;
  define(proto, "clientWidth", () => 1440);
  define(proto, "clientHeight", () => VIEW);
  define(proto, "offsetHeight", () => HEIGHT);
  define(document.documentElement, "scrollHeight", () => HEIGHT);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
    function (this: Element) {
      return this.tagName === "SECTION"
        ? new DOMRect(0, -window.scrollY, 1440, HEIGHT)
        : new DOMRect(0, 0, 10, 10);
    },
  );
  resetTrackOnce();
  host = document.body.appendChild(document.createElement("div"));
});

afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  host.remove();
  window.location.hash = "";
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("the story, as it is used", () => {
  it("starts on the intro card, with every other card down", () => {
    mount();
    play(100);
    expect(opacity("intro")).toBe(1);
    STEPS.slice(1).forEach(({ id }) => expect(opacity(id)).toBe(0));
  });

  it("follows the scroll up to the next floor's card, at his own pace", () => {
    mount();
    play(700);
    setScroll(at("idb"));
    play(100);
    expect(opacity("idb")).toBe(0);
    play(6000);
    expect(opacity("idb")).toBe(1);
    expect(opacity("intro")).toBe(0);
    expect(floorButton(/^Ground floor/).getAttribute("aria-current")).toBe(
      "location",
    );
  });

  it("takes a wheel notch over the scene and moves the page a little", () => {
    mount();
    play(100);
    const event = wheel(host.querySelector("svg")!, 400);
    expect(event.defaultPrevented).toBe(true);
    play(1500);
    expect(window.scrollY).toBeGreaterThan(5);
    expect(window.scrollY).toBeLessThan(VIEW * 0.25);
  });

  it("leaves pinch zoom and sideways swipes to the browser", () => {
    mount();
    const pinch = new WheelEvent("wheel", {
      deltaY: 50,
      ctrlKey: true,
      cancelable: true,
    });
    window.dispatchEvent(pinch);
    expect(pinch.defaultPrevented).toBe(false);
  });

  it("jumps to a floor from the menu and shows only its card", () => {
    mount();
    play(100);
    click(floorButton(/Leboncoin/));
    expect(window.scrollY).toBeCloseTo(at("leboncoin"), 0);
    play(5000);
    expect(opacity("leboncoin")).toBe(1);
    expect(STEPS.filter(({ id }) => opacity(id) > 0)).toHaveLength(1);
  });

  it("shows the text of a jump early, while Bolita is still on his way", () => {
    mount();
    play(700);
    click(floorButton(/Leboncoin/));
    play(700);
    expect(opacity("leboncoin")).toBe(1);
    const bolita = () =>
      host.querySelector("[data-hush]")!.getAttribute("transform");
    const onTheWay = bolita();
    play(300);
    expect(bolita()).not.toBe(onTheWay);
  });

  it("lands at once with reduced motion", () => {
    reducedMotion = true;
    mount();
    play(100);
    click(floorButton(/Leboncoin/));
    play(40);
    expect(opacity("leboncoin")).toBe(1);
  });

  it("brings up the card of a link reached with the keyboard", () => {
    mount();
    play(100);
    act(() => card("contact").querySelector("a")!.focus());
    play(5000);
    expect(opacity("contact")).toBe(1);
  });

  it("opens a link to a card right there, without riding up to it", () => {
    mount();
    play(50);
    // the browser scrolls to the anchor once the page has loaded
    setScroll(at("contact"));
    play(50);
    expect(opacity("contact")).toBe(1);
  });

  it("goes to the floor when the link changes with the page open", () => {
    mount();
    play(700);
    window.location.hash = "#qmenta";
    act(() => {
      window.dispatchEvent(new Event("hashchange"));
    });
    play(5000);
    expect(opacity("qmenta")).toBe(1);
  });

  it("lets a card taller than the screen scroll before the page", () => {
    mount();
    play(700);
    const intro = card("intro");
    define(intro, "scrollHeight", () => VIEW + 200);
    expect(wheel(intro, 100).defaultPrevented).toBe(false);
    intro.scrollTop = 200;
    expect(wheel(intro, 100).defaultPrevented).toBe(true);
  });

  it("counts only the floor picked after a jump, not the ones skipped", () => {
    mount();
    play(700);
    click(floorButton(/Roof/));
    play(6000);
    expect(named("story_milestone").map((e) => e.floor)).toEqual(["roof"]);
    expect(named("story_complete")).toHaveLength(0);
  });

  it("counts the story as complete once every floor was visited", () => {
    mount();
    play(700);
    setScroll(at("sigilo"));
    play(40000);
    expect(named("story_milestone")).toHaveLength(7);
    expect(named("story_complete")).toHaveLength(1);
  });

  it("redraws nothing while Bolita stands still, but the duck when he hops", async () => {
    mount();
    play(700);
    click(floorButton(/Warner/));
    play(5000);
    const changes: MutationRecord[] = [];
    const watcher = new MutationObserver((list) => {
      changes.push(...list);
    });
    watcher.observe(host, { subtree: true, attributes: true });
    play(1000);
    await Promise.resolve();
    changes.push(...watcher.takeRecords());
    watcher.disconnect();
    const duck = host.querySelector("[data-scene]")!.lastElementChild;
    expect(changes.filter((c) => c.target !== duck)).toEqual([]);
    // at most one little hop in that second
    expect(changes.length).toBeLessThan(25);
  });
});
