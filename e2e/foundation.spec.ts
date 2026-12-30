import { expect, test } from "@playwright/test";

test("the app announces Persian and right-to-left", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("lang", "fa");
  await expect(html).toHaveAttribute("dir", "rtl");
});

test("the browser's own bar has the main colour of the palette", async ({ page }) => {
  await page.goto("/");
  const theme = await page.locator('meta[name="theme-color"]').getAttribute("content");
  const main = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--main").trim(),
  );
  expect(theme).toBe(main);
});

test("text uses Vazirmatn when every outside host is blocked", async ({ page }) => {
  const outside: string[] = [];
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === "localhost" || url.protocol === "data:") return route.continue();
    outside.push(url.href);
    return route.abort();
  });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);

  const loaded = await page.evaluate(() =>
    [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family),
  );
  const used = await page.locator("body").evaluate((el) => getComputedStyle(el).fontFamily);
  expect(loaded.some((name) => name.toLowerCase().includes("vazirmatn"))).toBe(true);
  expect(used.toLowerCase()).toContain("vazirmatn");
  expect(outside).toEqual([]);
});
