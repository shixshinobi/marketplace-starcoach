import { expect, type Locator, test } from "@playwright/test";

const frame = (card: Locator) => card.locator("[data-leaf]");
const box = async (target: Locator) => (await target.boundingBox())!;

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/design-system");
});

test("wide and tall photos sit in equal frames without being stretched", async ({ page }) => {
  const tall = page.getByRole("link", { name: /تنگ سفالی/ });
  const wide = page.getByRole("link", { name: /تنگ پهن/ });
  const [a, b] = [await box(frame(tall)), await box(frame(wide))];
  expect(Math.abs(a.width - b.width)).toBeLessThan(1);
  expect(Math.abs(a.height - b.height)).toBeLessThan(1);
  await expect(frame(wide).locator("img")).toHaveCSS("object-fit", "cover");
});

test("a very long name is cut to two lines and moves nothing", async ({ page }) => {
  const long = page.getByRole("link", { name: /گلدان بزرگ/ });
  const short = page.getByRole("link", { name: /تنگ سفالی/ });
  const [a, b] = [await box(frame(long)), await box(frame(short))];
  expect(Math.abs(a.width - b.width)).toBeLessThan(1);
  expect(Math.abs(a.height - b.height)).toBeLessThan(1);
  const lines = await long
    .getByText(/گلدان بزرگ/)
    .evaluate((el) => el.clientHeight / Number.parseFloat(getComputedStyle(el).lineHeight));
  expect(Math.round(lines)).toBe(2);
});

test("a photo that fails to load becomes a motif in the same frame", async ({ page }) => {
  const broken = page.getByRole("link", { name: /کوزه‌ی لعابی/ });
  await broken.scrollIntoViewIfNeeded(); // photos load only when they come near the view
  await expect(broken.locator("[data-fallback]")).toBeVisible();
  const [a, b] = [
    await box(frame(broken)),
    await box(frame(page.getByRole("link", { name: /تنگ سفالی/ }))),
  ];
  expect(Math.abs(a.height - b.height)).toBeLessThan(1);
  await expect(broken).toContainText("بها با گفت‌وگو");
});
