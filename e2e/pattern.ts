import type { Page } from "@playwright/test";

export const band = (page: Page) => page.locator("[data-phase]").first();

/** Whether the pattern stands whole: one drawing in view, and no loose pieces. */
export const isWhole = (page: Page) =>
  band(page).evaluate((el) => {
    const still = el.querySelector("[data-still]")!;
    return (
      getComputedStyle(still).visibility === "visible" &&
      still.getBoundingClientRect().height > 0 &&
      el.querySelectorAll("[data-piece]").length === 0
    );
  });

/** How many loose pieces there are, and how many of them can be seen in the band. */
export const pieces = (page: Page) =>
  band(page).evaluate((el) => {
    const edge = el.getBoundingClientRect();
    const all = [...el.querySelectorAll("[data-piece]")].map((piece) => piece.getBoundingClientRect());
    return {
      count: all.length,
      inView: all.filter((box) => box.right > edge.left + 1 && box.left < edge.right - 1).length,
    };
  });

/** What the pattern looks like here: the colours of its ground, its ribbon and its brightest shapes. */
export const arrangement = (page: Page) =>
  band(page).evaluate((el) => {
    const fill = (colour: string) =>
      getComputedStyle(el.querySelector(`[data-still] pattern path[fill="var(--${colour})"]`)!).fill;
    return ["main", "second", "accent"].map(fill).join(" / ");
  });

/** Looks at the band in every frame from now on, whatever it is that moves it. */
export const watchPattern = (page: Page) =>
  band(page).evaluate((el) => {
    const w = window as unknown as { seen: { frames: number; moving: number } };
    w.seen = { frames: 0, moving: 0 };
    const look = () => {
      w.seen.frames++;
      const isMoving =
        el.querySelector("[data-piece]") !== null ||
        el.getAnimations({ subtree: true }).some((a) => a.playState === "running");
      if (isMoving) w.seen.moving++;
      requestAnimationFrame(look);
    };
    look();
  });
/** What `watchPattern` saw, once there was enough time for a whole motion. */
export const seen = async (page: Page) => {
  await page.waitForTimeout(900);
  return page.evaluate(
    () => (window as unknown as { seen: { frames: number; moving: number } }).seen,
  );
};
