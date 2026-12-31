import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const NEW_PAGES = [
  "/?for=mother&max=700",
  "/items?category=food",
  "/items/filigree-pendant",
  "/hojreh/narges",
  "/ganjeh",
  "/photo-credits",
];
const PAGES = ["/", "/messages", "/my-hojreh", "/design-system", "/no-such-page", ...NEW_PAGES];

/** Entrances fade in; colours and places are only right once they end. */
const entrancesEnd = async (page: Page) => {
  await page.waitForLoadState("networkidle");
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running"));
};

for (const path of PAGES) {
  test(`${path} has no accessibility errors`, async ({ page }) => {
    await page.goto(path);
    await entrancesEnd(page);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
  });

  test(`${path} fits narrow, medium and wide screens`, async ({ page }, testInfo) => {
    test.slow(); // three whole pages and pictures; a busy computer needs the time
    for (const width of [360, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await entrancesEnd(page);
      const problems = await page.evaluate(() => {
        const found: string[] = [];
        const root = document.documentElement;
        if (root.scrollWidth > root.clientWidth) found.push(`scrolls sideways: ${root.scrollWidth}`);
        for (const el of document.querySelectorAll<HTMLElement>("body *")) {
          const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim());
          if (!ownText || el.closest(".visually-hidden")) continue;
          const box = el.getBoundingClientRect();
          if (box.left < -1 || box.right > root.clientWidth + 1) found.push(`outside: ${el.textContent}`);
          const isCut = el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== "visible";
          if (isCut) found.push(`cut: ${el.textContent}`);
        }
        return found;
      });
      expect(problems, `at ${width}px`).toEqual([]);
      await testInfo.attach(`${width}`, {
        body: await page.screenshot({ fullPage: true }),
        contentType: "image/png",
      });
    }
  });
}

for (const path of ["/", "/messages", "/items/sohan", "/items", "/design-system"]) {
  test(`every control in ${path} can be reached with Tab and shows its focus`, async ({ page }) => {
    await page.goto(path);
    await entrancesEnd(page); // the answers are drawn again once the address is read
    const controls = await page.evaluate(() => {
      const all = [
        ...document.querySelectorAll<HTMLElement>("a[href], button:not(:disabled), input, select"),
      ].filter((el) => !el.closest("nextjs-portal"));
      all.forEach((el, i) => el.setAttribute("data-stop", String(i)));
      return all.length;
    });
    expect(controls).toBeGreaterThan(0);
    const reached: string[] = [];
    const unmarked: string[] = [];
    for (let i = 0; i < controls; i++) {
      await page.keyboard.press("Tab");
      const stop = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        const style = getComputedStyle(el);
        return {
          id: el.dataset.stop ?? el.tagName,
          name: el.textContent || el.tagName,
          ring: style.outlineStyle !== "none" && Number.parseFloat(style.outlineWidth) >= 2,
        };
      });
      reached.push(stop.id);
      if (!stop.ring) unmarked.push(stop.name);
    }
    expect(reached).toEqual(Array.from({ length: controls }, (_, i) => String(i)));
    expect(unmarked).toEqual([]);
  });
}

test("every control is at least 44 by 44 pixels", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const path of ["/", "/design-system", "/no-such-page", ...NEW_PAGES]) {
    await page.goto(path);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("a, button, label:has(input), input:not([type=checkbox]), select")]
        .filter((el) => !el.closest("nextjs-portal"))
        .map((el) => ({ name: el.textContent || el.tagName, box: el.getBoundingClientRect() }))
        .filter(({ box }) => box.width < 44 || box.height < 44)
        .map(({ name, box }) => `${name}: ${box.width}x${box.height}`),
    );
    expect(small, path).toEqual([]);
  }
});

test("a pressed button and card sink at once and come back", async ({ page }) => {
  await page.goto("/design-system");
  for (const target of [
    page.getByRole("button", { name: "پیدا کن" }),
    page.getByRole("link", { name: /تنگ سفالی/ }),
  ]) {
    await target.scrollIntoViewIfNeeded();
    const scale = () => target.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
    await target.hover();
    await page.mouse.down();
    await page.waitForTimeout(160);
    expect(await scale()).toBeLessThan(0.99);
    await page.mouse.move(0, 0);
    await page.mouse.up();
    await expect.poll(scale).toBe(1);
  }
});

test("a character costs less than 120 KB on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const sizes: number[] = [];
  page.on("response", async (response) => {
    if (response.url().includes("/characters/")) sizes.push((await response.body()).length);
  });
  await page.goto("/", { waitUntil: "networkidle" });
  expect(sizes.length).toBeGreaterThan(0);
  expect(Math.max(...sizes)).toBeLessThan(120 * 1024);
});
