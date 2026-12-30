import type { Page } from "@playwright/test";

export const band = (page: Page) => page.locator("[data-phase]").first();

/** Where every tile really is, and in which order the tiles stand. */
export const tiles = (page: Page) =>
  band(page).evaluate((el) => {
    const edge = el.getBoundingClientRect();
    return [...el.querySelectorAll<HTMLElement>("[data-tile]")].map((tile) => {
      const box = tile.getBoundingClientRect();
      const { transform } = getComputedStyle(tile);
      return {
        id: tile.dataset.tile,
        order: tile.style.order,
        still: transform === "none" || transform === "matrix(1, 0, 0, 1, 0, 0)",
        out: box.right <= edge.left || box.left >= edge.right,
      };
    });
  });
export const allStill = async (page: Page) => (await tiles(page)).every((tile) => tile.still);
export const orders = async (page: Page) => (await tiles(page)).map((tile) => tile.order).join();

/** Looks at the tiles in every frame from now on, whatever it is that moves them. */
export const watchTiles = (page: Page) =>
  band(page).evaluate((el) => {
    const w = window as unknown as { seen: { frames: number; moving: number } };
    w.seen = { frames: 0, moving: 0 };
    const look = () => {
      w.seen.frames++;
      const isMoving = [...el.querySelectorAll("[data-tile]")].some((tile) => {
        const { transform, translate, rotate, scale } = getComputedStyle(tile);
        return [transform, translate, rotate, scale].some((value) => value !== "none");
      });
      if (isMoving) w.seen.moving++;
      requestAnimationFrame(look);
    };
    look();
  });
/** What `watchTiles` saw, once there was enough time for a whole motion. */
export const seen = async (page: Page) => {
  await page.waitForTimeout(900);
  return page.evaluate(
    () => (window as unknown as { seen: { frames: number; moving: number } }).seen,
  );
};
