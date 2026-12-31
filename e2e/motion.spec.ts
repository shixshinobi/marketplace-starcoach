import { expect, type Page, test } from "@playwright/test";
import { arrangement, band, isWhole, pieces, seen, watchPattern } from "./pattern";

const go = (page: Page, name: string) =>
  page
    .getByRole("navigation", { name: "بخش‌های اصلی" })
    .getByRole("link", { name })
    .click({ noWaitAfter: true });
/** Holds back page data so that the next section is slow, as on a poor connection. */
const slowDown = (page: Page, ms: number, pages = /_rsc=/) =>
  page.route(pages, async (route) => {
    await new Promise((done) => setTimeout(done, ms));
    await route.continue().catch(() => {});
  });

test("the pattern leaves, and settles in a new arrangement within a second", async ({ page }) => {
  await page.goto("/");
  await expect(band(page)).toHaveAttribute("data-phase", "settled");
  await page.waitForLoadState("networkidle");
  const before = await arrangement(page);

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
  expect(await isWhole(page)).toBe(true);
  expect(await arrangement(page)).not.toBe(before);
});

test("the new page can be pressed before the pattern is back", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const found = await page.evaluate(
    () =>
      new Promise<{ phase?: string; reached: boolean }>((done) => {
        new MutationObserver((_, observer) => {
          const text = document.querySelector("main p");
          if (!text?.textContent?.includes("به‌زودی این‌جا می‌آید")) return;
          observer.disconnect();
          const box = text.getBoundingClientRect();
          // What a finger would touch there: nothing may lie over the page or make it inert.
          const touched = document.elementFromPoint(
            box.left + box.width / 2,
            box.top + box.height / 2,
          );
          done({
            phase: document.querySelector<HTMLElement>("[data-phase]")!.dataset.phase,
            reached: touched === text,
          });
        }).observe(document.querySelector("main")!, { childList: true, subtree: true });
        document.querySelector<HTMLElement>('nav a[href="/messages"]')!.click();
      }),
  );
  expect(found.phase).not.toBe("settled");
  expect(found.reached).toBe(true);
});

test("three quick choices end in the last one with the pattern whole", async ({ page }) => {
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
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("گفت‌وگوهای شما با سازندگان");
  await expect(band(page)).toHaveAttribute("data-phase", "settled");
  expect(await isWhole(page)).toBe(true);
});

test("a slow page keeps the pattern out and shows swaying motifs until it arrives", async ({ page }) => {
  await slowDown(page, 1500);
  await page.goto("/");
  await expect(band(page)).toHaveAttribute("data-phase", "settled");
  await go(page, "پیام‌ها");
  await expect(band(page)).toHaveAttribute("data-phase", "waiting");
  await expect(page.locator("[data-waiting] svg")).toHaveCount(3);
  await expect(page.locator("[data-waiting]")).toBeVisible();
  await expect(page.getByRole("status").first()).toHaveText("در حال آوردن صفحه");
  await expect.poll(async () => (await pieces(page)).inView).toBe(0);
  expect((await pieces(page)).count).toBeGreaterThan(20);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("گفت‌وگوهای شما با سازندگان");
  await expect(band(page)).toHaveAttribute("data-phase", "settled");
  await expect(page.locator("[data-waiting]")).toBeHidden();
  expect(await isWhole(page)).toBe(true);
});

test("going back to the current section while waiting brings the pattern home", async ({ page }) => {
  await slowDown(page, 2500);
  await page.goto("/");
  await go(page, "پیام‌ها");
  await expect(band(page)).toHaveAttribute("data-phase", "waiting");
  await go(page, "بازارچه");
  await expect(band(page)).toHaveAttribute("data-phase", "settled", { timeout: 1800 });
});

test("an answer given while a slow page is on its way brings the pattern home", async ({ page }) => {
  await slowDown(page, 6000, /\/messages.*_rsc=/);
  await page.goto("/");
  const home = await arrangement(page);
  await go(page, "پیام‌ها");
  await expect(band(page)).toHaveAttribute("data-phase", "waiting");
  await page.getByRole("link", { name: "پیشکشی برای عزیزی" }).click();
  await expect(page.getByRole("heading", { name: "پیشکش برای کیست؟" })).toBeVisible();
  await expect(band(page)).toHaveAttribute("data-phase", "settled", { timeout: 2000 });
  await expect(page.getByRole("status").first()).toBeEmpty();
  expect(await arrangement(page)).toBe(home);
});

test("red and teal never touch in the pattern: they are its ground and its ribbon, in every section", async ({ page }) => {
  const seenHere = new Set<string>();
  for (const path of ["/", "/messages", "/my-hojreh"]) {
    await page.goto(path);
    const colours = await arrangement(page);
    seenHere.add(colours);
    const [ground, ribbon] = colours.split(" / ");
    expect([ground, ribbon].sort(), path).toEqual(["rgb(15, 111, 123)", "rgb(188, 41, 63)"]);
  }
  expect(seenHere.size).toBe(3);
});

test("the browser's back button moves the pattern too", async ({ page }) => {
  await page.goto("/");
  const home = await arrangement(page);
  await go(page, "پیام‌ها");
  await expect(page).toHaveURL(/messages/);
  await expect(band(page)).toHaveAttribute("data-phase", "settled");
  await page.goBack();
  await expect.poll(() => arrangement(page)).toBe(home);
});

test("pressing Back while a slow page is on its way brings the pattern home", async ({ page }) => {
  await slowDown(page, 8000, /\/messages.*_rsc=/);
  await page.goto("/my-hojreh");
  const home = await arrangement(page);
  await go(page, "بازارچه");
  await expect(page).toHaveURL(/3210\/$/);
  await expect(band(page)).toHaveAttribute("data-phase", "settled");
  await go(page, "پیام‌ها");
  await expect(band(page)).toHaveAttribute("data-phase", "waiting");
  await page.goBack();
  await expect(page).toHaveURL(/my-hojreh/);
  await expect(band(page)).toHaveAttribute("data-phase", "settled", { timeout: 2000 });
  await expect(page.getByRole("status").first()).toBeEmpty();
  expect(await arrangement(page)).toBe(home);
  expect(await isWhole(page)).toBe(true);
});

test("a slow way Back shows the waiting motifs too", async ({ page }) => {
  await page.goto("/");
  await go(page, "پیام‌ها");
  await expect(page).toHaveURL(/messages/);
  await slowDown(page, 2500, /3210\/\?_rsc=/);
  // The menu asks for its pages ahead of time as soon as the app's script is running.
  const isRunning = page.waitForRequest(/3210\/\?_rsc=/);
  await page.reload();
  await isRunning;
  await page.goBack();
  await expect(band(page)).toHaveAttribute("data-phase", "waiting");
  await expect(page.getByRole("status").first()).toHaveText("در حال آوردن صفحه");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("هنر دست، از دل خانه‌های ایران");
  await expect(band(page)).toHaveAttribute("data-phase", "settled");
});

test("an answer in the moment area does not move the pattern", async ({ page }) => {
  await page.goto("/design-system");
  await watchPattern(page);
  await page.getByRole("button", { name: "پیشکشی برای عزیزی" }).click();
  await expect(page.getByRole("heading", { name: "پیشکش برای کیست؟" })).toBeVisible();
  const { frames, moving } = await seen(page);
  expect(frames).toBeGreaterThan(10);
  expect(moving).toBe(0);
  // The watcher itself works: it does see a real motion.
  await page.getByRole("button", { name: "پیام‌ها" }).click();
  expect((await seen(page)).moving).toBeGreaterThan(0);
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
    // With the next page at hand there is nothing to wait for; the waiting motifs have their own test.
    await page.waitForLoadState("networkidle");
    const before = await arrangement(page);
    await watchPattern(page);
    await go(page, "حجره‌ی من");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("هنرتان را به بازارچه بیاورید");
    expect(await arrangement(page)).not.toBe(before);
    const { frames, moving } = await seen(page);
    expect(frames).toBeGreaterThan(10);
    expect(moving).toBe(0);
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
