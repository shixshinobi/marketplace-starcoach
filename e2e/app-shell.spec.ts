import { expect, type Page, test } from "@playwright/test";

const menu = (page: Page) => page.getByRole("navigation", { name: "بخش‌های اصلی" });
const current = (page: Page) => menu(page).locator('[aria-current="page"]');

const SECTIONS = [
  { path: "/", label: "بازارچه", title: "هنر دست، از دل خانه‌های ایران", who: "golab-ask" },
  { path: "/messages", label: "پیام‌ها", title: "گفت‌وگوهای شما با سازندگان", who: "mahrokh-hello" },
  { path: "/my-hojreh", label: "حجره‌ی من", title: "هنرتان را به بازارچه بیاورید", who: "karim-hello" },
];

for (const { path, label, title, who } of SECTIONS) {
  test(`opening ${path} directly shows ${label} as the current section`, async ({ page }) => {
    await page.goto(path);
    await expect(current(page)).toHaveText(label);
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(page.locator(`main img[src*="${who}"]`)).toBeVisible();
    await expect(page.locator("main p").first()).not.toBeEmpty();
  });
}

test("the menu moves between sections", async ({ page }) => {
  await page.goto("/");
  await menu(page).getByRole("link", { name: "پیام‌ها" }).click();
  await expect(page).toHaveURL(/\/messages$/);
  await expect(current(page)).toHaveText("پیام‌ها");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("گفت‌وگوهای شما با سازندگان");
});

test("an address that does not exist is answered in the bazaar's own voice", async ({ page }) => {
  await page.goto("/design-system");
  await page.getByRole("link", { name: /تنگ سفالی/ }).click();
  await expect(page).toHaveURL(/\/items\/jug$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("این صفحه را پیدا نکردیم");
  await expect(menu(page)).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "رفتن به بازارچه" }).click();
  await expect(page).toHaveURL(/3210\/$/);
  await expect(current(page)).toHaveText("بازارچه");
});

test("on a phone the menu stays at the bottom and hides nothing", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/my-hojreh");
  await expect(page.getByRole("main").getByRole("link")).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const bar = (await menu(page).boundingBox())!;
  expect(Math.round(bar.y + bar.height)).toBe(640);
  const last = (await page.locator("main > :last-child").boundingBox())!;
  expect(last.y + last.height).toBeLessThanOrEqual(bar.y);
});

test("on a wide screen the menu is at the top and stays while scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 500 });
  await page.goto("/");
  expect((await menu(page).boundingBox())!.y).toBeLessThan(80);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(menu(page)).toBeInViewport();
});

test("an answer moves nothing above the moment area", async ({ page }) => {
  await page.goto("/design-system");
  const title = page.getByRole("heading", { level: 1 });
  const before = await title.boundingBox();
  await page.getByRole("button", { name: "پیشکشی برای عزیزی" }).click();
  await expect(page.getByRole("heading", { name: "پیشکش برای کیست؟" })).toBeVisible();
  const scroll = await page.evaluate(() => window.scrollY);
  const after = (await title.boundingBox())!;
  expect(Math.round(after.x)).toBe(Math.round(before!.x));
  expect(Math.round(after.y + scroll)).toBe(Math.round(before!.y));
});
