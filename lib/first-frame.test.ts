import { describe, expect, it } from "vitest";
import { FIRST_FRAME_SCRIPT } from "@/lib/first-frame";
import { CAMERA, characterAt, viewBoxFor } from "@/lib/story";

/** Runs the inline script on a made-up screen and returns the camera it sets. */
const run = (width: number, height: number) => {
  let viewBox = "";
  const svg = {
    parentElement: { clientWidth: width, clientHeight: height },
    setAttribute: (_: string, value: string) => {
      viewBox = value;
    },
  };
  new Function("document", "innerWidth", FIRST_FRAME_SCRIPT)(
    { querySelector: () => svg },
    width,
  );
  return viewBox.split(" ").map(Number);
};

describe("first frame", () => {
  it.each([
    [1440, 900],
    [1920, 1080],
    [1024, 1366],
    [1280, 400],
    [768, 1024],
    [390, 844],
    [320, 568],
    [844, 390],
  ])("frames the street like the story does at %i×%i", (width, height) => {
    const me = characterAt(0);
    const box = viewBoxFor(width, height, me.y - CAMERA.eye, me.x);
    const [x, y, w, h] = run(width, height);
    expect(x).toBeCloseTo(box.x);
    expect(y).toBeCloseTo(box.y);
    expect(w).toBeCloseTo(box.w);
    expect(h).toBeCloseTo(box.h);
  });

  it("does nothing on a page without the scene", () => {
    expect(() =>
      new Function("document", FIRST_FRAME_SCRIPT)({
        querySelector: () => null,
      }),
    ).not.toThrow();
  });
});
