import { expect, type Locator, test } from "@playwright/test";

const frame = (card: Locator) => card.locator("[data-frame]");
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
  await expect(frame(wide).locator("img")).toHaveCSS("object-fit", "contain");
});

test("the whole photo is inside the painted margin, with nothing of it cut", async ({ page }) => {
  for (const path of ["/items", "/items/blue-mug", "/my-hojreh/new"]) {
    await page.goto(path);
    const all = page.locator("main [data-frame]");
    await expect(all.first().locator("img")).toBeVisible();
    const seen = await all.evaluateAll((frames) =>
      frames.flatMap((frame) => {
        const photo = frame.querySelector("img");
        if (!photo) return [];
        const [out, inside] = [frame.getBoundingClientRect(), photo.getBoundingClientRect()];
        return {
          margin: Math.min(inside.left - out.left, out.right - inside.right, inside.top - out.top, out.bottom - inside.bottom),
          ratio: inside.height / inside.width,
          round: getComputedStyle(photo.parentElement!).borderRadius,
        };
      }),
    );
    expect(seen.length).toBeGreaterThanOrEqual(3);
    for (const { margin, ratio, round } of seen) {
      expect(margin).toBeGreaterThanOrEqual(5);
      expect(ratio).toBeCloseTo(1.12, 1);
      expect(round).toBe("0px");
    }
  }
});

test("the margin is really painted, and a small one more simply", async ({ page }) => {
  const drawing = (target: Locator) =>
    target.locator("[data-frame] > span").first().evaluate((el) => {
      const { borderImageSource, borderTopWidth } = getComputedStyle(el);
      return { file: borderImageSource.match(/([\w-]+\.svg)/)?.[1], width: Number.parseFloat(borderTopWidth) };
    });
  await page.goto("/items/blue-mug");
  const large = await drawing(page.locator("main"));
  await page.goto("/my-hojreh/new");
  const small = await drawing(page.getByRole("button", { name: /عکس نمونه/ }).first());
  expect([large.file, small.file]).toEqual(["katibe.svg", "katibe-small.svg"]);
  // A part of a pixel would let the lines slip beside the corners.
  expect([large.width % 1, small.width % 1]).toEqual([0, 0]);
  for (const file of ["katibe.svg", "katibe-small.svg"]) {
    const answer = await page.request.get(`/frames/${file}`);
    expect(answer.headers()["content-type"]).toContain("image/svg+xml");
  }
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
