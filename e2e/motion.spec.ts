import { expect, type Page, test } from "@playwright/test";

const go = (page: Page, name: string) =>
  page
    .getByRole("navigation", { name: "بخش‌های اصلی" })
    .getByRole("link", { name })
    .click({ noWaitAfter: true });
const band = (page: Page) => page.locator("[data-phase]").first();

/** Where every tile really is, and in which order the tiles stand. */
const tiles = (page: Page) =>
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
const allStill = async (page: Page) => (await tiles(page)).every((tile) => tile.still);
const orders = async (page: Page) => (await tiles(page)).map((tile) => tile.order).join();

/** Records the animations that start from now on. */
const watchAnimations = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as { moved: string[] };
    w.moved = [];
    const original = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      w.moved.push((this as HTMLElement).dataset.tile ?? this.tagName);
      return original.apply(this, args);
    };
  });
const moved = (page: Page) =>
  page.evaluate(() => (window as unknown as { moved: string[] }).moved.length);

/** Holds back page data so that the next section is slow, as on a poor connection. */
const slowDown = (page: Page, ms: number) =>
  page.route(/_rsc=/, async (route) => {
    await new Promise((done) => setTimeout(done, ms));
    await route.continue().catch(() => {});
  });

test("the tiles leave, and settle in a new arrangement within a second", async ({ page }) => {
  await page.goto("/");
  await expect(band(page)).toHaveAttribute("data-phase", "settled");
  await page.waitForLoadState("networkidle");
  const before = await orders(page);

  const time = await band(page).evaluate(
    (el) =>
      new Promise<number>((done) => {
        let start = 0;
        new MutationObserver(() => {
          if ((el as HTMLElement).dataset.phase === "leaving") start = performance.now();
          if ((el as HTMLElement).dataset.phase === "settled") done(performance.now() - start);
        }).observe(el, { attributeFilter: ["data-phase"] });
        document.querySelector<HTMLElement>('nav a[href="/messages"]')!.click();
      }),
  );
  expect(time).toBeLessThan(1000);
  expect(await allStill(page)).toBe(true);
  expect(await orders(page)).not.toBe(before);
});

test("the new page can be used before the tiles are back", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const wasMoving = await page.evaluate(
    () =>
      new Promise<boolean>((done) => {
        new MutationObserver((_, observer) => {
          if (!document.querySelector("h1")?.textContent?.includes("گفت‌وگوهای")) return;
          observer.disconnect();
          done(document.querySelector<HTMLElement>("[data-phase]")!.dataset.phase !== "settled");
        }).observe(document.querySelector("main")!, { childList: true, subtree: true });
        document.querySelector<HTMLElement>('nav a[href="/messages"]')!.click();
      }),
  );
  expect(wasMoving).toBe(true);
});

test("three quick choices end in the last one with all 14 tiles in place", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.evaluate(async () => {
    const press = (href: string) =>
      document.querySelector<HTMLElement>(`nav a[href="${href}"]`)!.click();
    const pause = () => new Promise((done) => setTimeout(done, 130));
    press("/my-hojreh");
    await pause();
    press("/");
    await pause();
    press("/messages");
  });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("گفت‌وگوهای شما با هنرمندان");
  await expect(band(page)).toHaveAttribute("data-phase", "settled");
  const end = await tiles(page);
  expect(end).toHaveLength(14);
  expect(new Set(end.map((tile) => tile.order)).size).toBe(14);
  expect(end.every((tile) => tile.still && !tile.out)).toBe(true);
});

test("a slow page keeps the tiles out and shows swaying motifs until it arrives", async ({ page }) => {
  await slowDown(page, 1500);
  await page.goto("/");
  await expect(band(page)).toHaveAttribute("data-phase", "settled");
  await go(page, "پیام‌ها");
  await expect(band(page)).toHaveAttribute("data-phase", "waiting");
  await expect(page.locator("[data-waiting] svg")).toHaveCount(3);
  await expect(page.locator("[data-waiting]")).toBeVisible();
  await expect(page.getByRole("status").first()).toHaveText("در حال آوردن صفحه");
  await expect.poll(async () => (await tiles(page)).every((tile) => tile.out)).toBe(true);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("گفت‌وگوهای شما با هنرمندان");
  await expect(band(page)).toHaveAttribute("data-phase", "settled");
  await expect(page.locator("[data-waiting]")).toBeHidden();
  expect(await allStill(page)).toBe(true);
});

test("going back to the current section while waiting brings the tiles home", async ({ page }) => {
  await slowDown(page, 2500);
  await page.goto("/");
  await go(page, "پیام‌ها");
  await expect(band(page)).toHaveAttribute("data-phase", "waiting");
  await go(page, "بازارچه");
  await expect(band(page)).toHaveAttribute("data-phase", "settled", { timeout: 1800 });
});

test("the browser's back button moves the tiles too", async ({ page }) => {
  await page.goto("/");
  const home = await orders(page);
  await go(page, "پیام‌ها");
  await expect(page).toHaveURL(/messages/);
  await expect(band(page)).toHaveAttribute("data-phase", "settled");
  await page.goBack();
  await expect.poll(() => orders(page)).toBe(home);
});

test("an answer in the moment area does not move the tiles", async ({ page }) => {
  await page.goto("/design-system");
  await watchAnimations(page);
  await page.getByRole("button", { name: "پیشکشی برای عزیزی" }).click();
  await expect(page.getByRole("heading", { name: "پیشکش برای کیست؟" })).toBeVisible();
  expect(await moved(page)).toBe(0);
});

test("only the main title is woven in", async ({ page }) => {
  await page.goto("/design-system");
  const woven = await page.evaluate(() =>
    [...document.querySelectorAll("h1, h2, h3")]
      .filter((title) =>
        [...title.querySelectorAll("*"), title].some(
          (el) => getComputedStyle(el).animationName !== "none",
        ),
      )
      .map((title) => title.tagName),
  );
  expect(woven).toEqual(["H1"]);
});

test("a character comes in once and then keeps still", async ({ page }) => {
  await page.goto("/my-hojreh");
  const running = () =>
    page
      .locator("[data-character]")
      .evaluate((el) => el.getAnimations().filter((a) => a.playState === "running").length);
  const name = await page
    .locator("[data-character]")
    .evaluate((el) => getComputedStyle(el).animationName);
  expect(name).not.toBe("none");
  await expect.poll(running).toBe(0);
  await page.waitForTimeout(1500);
  expect(await running()).toBe(0);
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("a new section comes without any movement", async ({ page }) => {
    await page.goto("/");
    const before = await orders(page);
    await watchAnimations(page);
    await go(page, "حجره‌ی من");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("هنرتان را به بازارچه بیاورید");
    expect(await orders(page)).not.toBe(before);
    expect(await moved(page)).toBe(0);
    const styled = await page.evaluate(() =>
      [...document.querySelectorAll("*")]
        .map((el) => getComputedStyle(el).animationName)
        .filter((name) => name !== "none"),
    );
    expect(styled).toEqual([]);
  });

  test("the waiting motifs stand still", async ({ page }) => {
    await slowDown(page, 1500);
    await page.goto("/");
    await go(page, "پیام‌ها");
    const waiting = page.locator("[data-waiting]");
    await expect(waiting).toBeVisible();
    const names = await waiting
      .locator("svg")
      .evaluateAll((all) => all.map((el) => getComputedStyle(el).animationName));
    expect(names).toEqual(["none", "none", "none"]);
  });
});
