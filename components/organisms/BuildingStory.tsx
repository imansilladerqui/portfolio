"use client";

import type { FocusEvent, MouseEvent } from "react";
import {
  BuildingScene,
  Cabin,
  SHAFT_X,
  Skyline,
} from "@/components/atoms/BuildingScene";
import { Bolita, Duck } from "@/components/atoms/Characters";
import { FloorNav } from "@/components/molecules/FloorNav";
import { StoryCards } from "@/components/molecules/StoryCards";
import { useStory } from "@/hooks/useStory";
import { trackEvent } from "@/lib/analytics";
import { DUCK_GAP } from "@/lib/duck";
import {
  CHARACTER_SCALE,
  START_X,
  STEPS,
  STREET_Y,
  TOTAL_VH,
  isStepId,
} from "@/lib/story";
import type { Portfolio } from "@/types/portfolio";

/** What each scroll stretch reports when seen (see AnalyticsListener). */
const VIEW_NAMES: Partial<Record<string, string>> = {
  sigilo: "side_project",
  velko: "side_project_velko",
  stack: "stack",
  contact: "contact",
};

/** The step an element belongs to, from the closest `data-…` attribute. */
const stepOf = (target: EventTarget, attribute: "data-step" | "data-jump") => {
  const id = (target as Element)
    .closest(`[${attribute}]`)
    ?.getAttribute(attribute);
  return id && isStepId(id) ? id : null;
};

/** The scroll story: the scene, the menu and the cards. useStory moves them. */
export const BuildingStory = ({ portfolio }: { portfolio: Portfolio }) => {
  const { identity, story } = portfolio;
  const {
    sectionRef,
    stageRef,
    svgRef,
    charRef,
    duckRef,
    cabinRef,
    cueRef,
    active,
    goTo,
    bringUp,
  } = useStory();

  // Logos on each floor (and the roof sign) jump there, like the menu.
  const onSceneClick = (event: MouseEvent) => {
    const id = stepOf(event.target, "data-jump");
    if (!id) return;
    trackEvent("floor_jump", { floor: id, source: "logo" });
    goTo(id);
  };

  // Keyboard: tabbing into a card that is not up (a contact link, say) rides
  // to its step, so focus never lands on something hidden.
  const onCardFocus = (event: FocusEvent) => {
    const id = stepOf(event.target, "data-step");
    if (id) bringUp(id);
  };

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-label={identity.name}
      className="story relative"
      style={{ height: `${TOTAL_VH}svh` }}
    >
      <div
        ref={stageRef}
        className="story-stage sticky top-0 h-svh overflow-hidden"
        style={{ background: "linear-gradient(180deg, #a9dcf5, #fff1e2)" }}
      >
        {/* scroll reminder, shown once the intro card's cue has gone */}
        <div
          ref={cueRef}
          data-show="false"
          aria-hidden="true"
          className="scroll-reminder pointer-events-none absolute top-[26%] right-3 z-10 lg:top-auto lg:right-6 lg:bottom-6"
        >
          <span className="scroll-cue inline-flex h-8 w-5 justify-center rounded-full shadow-[0_0_6px_rgb(27_21_48/0.35)] ring-[1.5px] ring-white/90">
            <span className="scroll-cue-dot mt-auto mb-1.5 block size-1.5 rounded-full bg-pink" />
          </span>
        </div>
        <svg
          ref={svgRef}
          data-scene
          role="img"
          aria-label={story.sceneLabel}
          className="absolute inset-0 h-full w-full"
          onClick={onSceneClick}
          viewBox="-600 660 1600 1000"
          preserveAspectRatio="xMidYMid slice"
          // the first-frame script fits it to the screen before React starts
          suppressHydrationWarning
        >
          <Skyline />
          <BuildingScene />
          <g ref={cabinRef} transform={`translate(${SHAFT_X} 1500)`}>
            <Cabin />
          </g>
          <g
            ref={charRef}
            transform={`translate(${START_X} ${STREET_Y}) scale(${CHARACTER_SCALE})`}
          >
            <Bolita />
          </g>
          <g
            ref={duckRef}
            transform={`translate(${START_X + DUCK_GAP} ${STREET_Y}) scale(${-CHARACTER_SCALE} ${CHARACTER_SCALE})`}
          >
            <Duck />
          </g>
        </svg>

        <FloorNav portfolio={portfolio} active={active} onGo={goTo} />

        <div
          onFocus={onCardFocus}
          // the top clears the menu, which grows with the text size (rem)
          className="story-cards pointer-events-none absolute inset-x-0 top-18 bottom-0 grid grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] px-4 pb-6 sm:top-20 sm:px-10 lg:top-22 lg:pb-8"
        >
          <StoryCards portfolio={portfolio} />
        </div>
      </div>

      {/* one scroll stretch per step: anchors, view tracking and wheel stops */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {STEPS.map(({ id, vh }) => (
          <div
            key={id}
            id={id === "intro" ? undefined : id}
            data-track-view={
              id === "intro" ? undefined : (VIEW_NAMES[id] ?? `floor_${id}`)
            }
            style={{ height: `${vh}svh` }}
          />
        ))}
      </div>
    </section>
  );
};
