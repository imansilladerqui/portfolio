import Image from "next/image";
import { trackEvent } from "@/lib/analytics";
import { focusRing } from "@/lib/styles";
import type { StepId } from "@/lib/story";
import type { Portfolio } from "@/types/portfolio";

/** Short labels for the floor buttons, ground floor first. */
const FLOOR_SHORT = ["G", "1", "2", "3", "4", "5"];

/** Grows the touch area to 44px tall without changing how the button looks. */
const touchArea =
  "relative before:absolute before:-inset-x-px before:-inset-y-1";

/** The menu over the scene: the logo (street) and one stop per floor. */
export const FloorNav = ({
  portfolio: { story, a11y },
  active,
  onGo,
}: {
  portfolio: Portfolio;
  active: StepId;
  onGo: (id: StepId | "street") => void;
}) => {
  const floors: Array<{ id: StepId; label: string; name: string }> = [
    ...story.chapters.map((chapter, i) => ({
      id: chapter.id,
      label: FLOOR_SHORT[i],
      name: `${chapter.floor}: ${chapter.company}`,
    })),
    { id: "sigilo", label: story.nav.roof, name: story.nav.roof },
  ];
  const onRoof =
    active === "sigilo" ||
    active === "velko" ||
    active === "stack" ||
    active === "contact";

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-start justify-between gap-2 p-3 sm:p-4">
      <nav
        aria-label={a11y.navigation}
        className="pointer-events-auto flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full bg-white/90 p-1.5 shadow-md sm:gap-1"
      >
        <a
          href="#top"
          onClick={(event) => {
            event.preventDefault();
            onGo("street");
          }}
          aria-label={a11y.backToTop}
          data-track="nav_click"
          data-track-target="street"
          className={`flex h-9 shrink-0 items-center rounded-full px-2 ${touchArea} ${focusRing}`}
        >
          <Image
            src="/imd-logo-light.png"
            alt=""
            width={523}
            height={188}
            priority
            className="h-auto w-[46px] sm:w-[56px]"
          />
        </a>
        {floors.map(({ id, label, name }) => {
          const current = id === "sigilo" ? onRoof : active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                trackEvent("floor_jump", { floor: id, source: "menu" });
                onGo(id);
              }}
              aria-label={name}
              title={name}
              aria-current={current ? "location" : undefined}
              className={`flex h-9 min-w-9 shrink-0 cursor-pointer items-center justify-center rounded-full px-2 text-sm font-semibold transition-colors sm:px-2.5 ${
                current ? "bg-ink text-white" : "text-ink hover:bg-ink/8"
              } ${touchArea} ${focusRing}`}
            >
              {label}
            </button>
          );
        })}
      </nav>
    </div>
  );
};
