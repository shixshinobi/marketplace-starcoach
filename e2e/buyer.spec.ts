import { expect, type Page, test } from "@playwright/test";
import { arrangement, band, seen, watchPattern } from "./pattern";

const menu = (page: Page) => page.getByRole("navigation", { name: "بخش‌های اصلی" });
const cards = (page: Page) => page.locator('main a[href^="/items/"]');
const names = (page: Page) => cards(page).evaluateAll((all) => all.map((a) => a.getAttribute("href")));

test("a خریدار gets from the first question to a phone number in five taps", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  let taps = 0;
  const tap = async (role: "link" | "button", name: string | RegExp) => {
    await page.getByRole("main").getByRole(role, { name }).first().click();
    taps++;
  };
  await tap("link", "پیشکشی برای عزیزی");
  await tap("link", "مادر");
  await tap("link", "تا ۷۰۰ هزار تومان");
  await tap("link", /لیوان سفالی لاجوردی/);
  await tap("button", "تماس با سازنده");
  await expect(page.getByText("۰۹۰۰ ۰۰۰ ۰۰۴")).toBeVisible();
  expect(taps).toBe(5);
});

test("Back from a gift shows the same three, and then goes one question back", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "پیشکشی برای عزیزی" }).click();
  await page.getByRole("link", { name: "دوست" }).click();
  await page.getByRole("link", { name: "هر بهایی" }).click();
  await page.getByRole("link", { name: "سه‌تای دیگر" }).click();
  const title = page.getByRole("heading", { name: "پیشکش برای دوست، با هر بهایی" });
  await expect(title).toBeVisible();
  const gifts = page.locator("section").filter({ has: title }).getByRole("listitem");
  await expect(gifts).toHaveCount(3);
  const before = await gifts.allTextContents();

  await gifts.first().getByRole("link").click();
  await expect(page).toHaveURL(/\/items\//);
  await page.goBack();
  await expect(title).toBeVisible();
  expect(await gifts.allTextContents()).toEqual(before);

  await page.goBack();
  await page.goBack();
  await expect(page.getByRole("heading", { name: "برای دوست، تا چه بهایی؟" })).toBeVisible();
});

test("answering with the keyboard moves focus to the new title, and nothing around it", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const places = async () => ({
    menu: await menu(page).boundingBox(),
    band: await band(page).boundingBox(),
    title: await page.getByRole("heading", { level: 1 }).boundingBox(),
  });
  const before = await places();
  await watchPattern(page);
  await page.getByRole("link", { name: "پیشکشی برای عزیزی" }).focus();
  await page.keyboard.press("Enter");
  const question = page.getByRole("heading", { name: "پیشکش برای کیست؟" });
  await expect(question).toBeFocused();
  expect(await places()).toEqual(before);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "مادر" })).toBeFocused();
  expect((await seen(page)).moving).toBe(0);
});

test("the other answers open the right list", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "یادگاری برای خودم" }).click();
  await expect(page.getByRole("link", { name: "همه‌ی صنایع دستی" })).toHaveAttribute("aria-current", "true");
  await expect(cards(page)).toHaveCount(18);
  await page.goBack();
  await page.getByRole("link", { name: "خوراک خانگی", exact: true }).click();
  await expect(cards(page)).toHaveCount(6);
});

test("filters stay in the address, through a ساخته and back, and a reload", async ({ page }) => {
  await page.goto("/items");
  await expect(cards(page)).toHaveCount(24);
  await page.getByRole("link", { name: "خوراک خانگی" }).click();
  await page.getByRole("combobox").selectOption({ label: "تبریز" });
  await expect(page).toHaveURL(/category=food&city=tabriz/);
  await expect(page.getByText("۳ ساخته")).toBeVisible();
  const before = await names(page);
  await cards(page).first().click();
  await expect(page.getByRole("button", { name: "تماس با سازنده" })).toBeVisible();
  await page.goBack();
  await expect(cards(page)).toHaveCount(3);
  expect(await names(page)).toEqual(before);
  await expect(page.getByRole("combobox")).toHaveValue("tabriz");
  await page.reload();
  await expect(cards(page)).toHaveCount(3);
  await page.getByRole("combobox").selectOption({ label: "رشت" });
  await expect(cards(page)).toHaveCount(6);
});

test("an address with unknown filters shows everything", async ({ page }) => {
  await page.goto("/items?category=cars&city=paris");
  await expect(cards(page)).toHaveCount(24);
});

test("a saved ساخته is still in the گنجه after a reload", async ({ page }) => {
  await page.goto("/items/sohan");
  await page.getByRole("button", { name: "در گنجه‌ی من بگذار" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "در گنجه‌ی شماست" })).toBeVisible();
  await page.goto("/");
  await page.getByRole("link", { name: "گنجه‌ی من، ۱ ساخته" }).click();
  await expect(page).toHaveURL(/ganjeh/);
  expect(await names(page)).toEqual(["/items/sohan"]);
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`saving ${reducedMotion === "reduce" ? "without motion only fills the chest" : "drops a star in the chest"}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/items/sohan");
    const chest = page.getByRole("main").locator("button [data-chest]");
    const moves = () =>
      chest.evaluate((el) =>
        el
          .getAnimations({ subtree: true })
          // Neither the fade of a colour nor the pointer that is over it.
          .filter((a) => !("transitionProperty" in a))
          .map((a) => Number(a.effect!.getComputedTiming().endTime)),
      );
    await page.getByRole("button", { name: "در گنجه‌ی من بگذار" }).click();
    const running = await moves();
    await expect(page.getByRole("button", { name: "در گنجه‌ی شماست" })).toBeVisible();
    await expect(chest).toHaveAttribute("data-chest", "full");
    if (reducedMotion === "reduce") return expect(running).toEqual([]);
    expect(running).toHaveLength(3);
    expect(Math.max(...running)).toBeLessThan(1000);
    await page.reload();
    await expect(chest).toHaveAttribute("data-chest", "full");
    expect(await moves()).toEqual([]);
  });
}

test("the label of the save button goes over into the other without a jump", async ({ page }) => {
  await page.goto("/items/sohan");
  const save = page.getByRole("button", { name: "در گنجه‌ی من بگذار" });
  const before = await save.boundingBox();
  await save.click();
  const saved = page.getByRole("button", { name: "در گنجه‌ی شماست" });
  const seen = await saved.evaluate((el) =>
    [...el.querySelectorAll("[data-shown]")].map((face) =>
      face.getAnimations().some((a) => (a as CSSTransition).transitionProperty === "opacity"),
    ),
  );
  expect(seen).toEqual([true, true]);
  await page.mouse.move(0, 0);
  await expect.poll(() => saved.boundingBox()).toEqual(before);
});

for (const hasTouch of [false, true]) {
  test(`the icon ${hasTouch ? "keeps still under a finger" : "answers the pointer"}`, async ({ browser }) => {
    const context = await browser.newContext({ hasTouch, isMobile: hasTouch, viewport: { width: 390, height: 800 } });
    const page = await context.newPage();
    await page.goto("/items/sohan");
    const handset = page.locator("main button [data-icon=phone] path");
    const pose = () => handset.evaluate((el) => getComputedStyle(el).transform);
    expect(await pose()).toBe("none");
    await page.getByRole("button", { name: "تماس با سازنده" }).hover();
    await page.waitForTimeout(300);
    if (hasTouch) expect(await pose()).toBe("none");
    else expect(await pose()).not.toBe("none");
    await context.close();
  });
}

test("the phone rings once when its number comes, and the menu says only its words", async ({ page }) => {
  await page.goto("/items/sohan");
  await expect(menu(page).getByRole("link")).toHaveText(["بازارچه", "پیام‌ها", "حجره‌ی من"]);
  await expect(menu(page).getByRole("link", { name: "پیام‌ها", exact: true })).toBeVisible();
  const runs = () =>
    page.locator("main p [data-icon=phone]").evaluate((el) =>
      el.getAnimations().map((a) => a.effect!.getTiming().iterations),
    );
  await page.getByRole("button", { name: "تماس با سازنده" }).click();
  expect(await runs()).toEqual([1]);
  await page.reload();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "تماس با سازنده" }).click();
  expect(await runs()).toEqual([]);
});

test("a ساخته leads to the hojreh of its سازنده", async ({ page }) => {
  await page.goto("/items/blue-mug");
  await page.getByRole("link", { name: "حجره‌ی یوسف" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "حجره‌ی یوسف" })).toBeVisible();
  await expect(cards(page)).toHaveCount(3);
});

for (const path of ["/items/no-such-item", "/hojreh/nobody"]) {
  test(`${path} is not found, with one menu`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("این صفحه را پیدا نکردیم");
    await expect(menu(page)).toHaveCount(1);
  });
}

test("the home page says where its photos come from", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "عکس‌ها از کیست؟" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("عکس‌ها از کیست؟");
  await expect(page.getByText(/^عکاس:/)).toHaveCount(28);
});

test("the pattern keeps still on the way into a ساخته, back, and on to another section", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const home = await arrangement(page);
  await watchPattern(page);
  await cards(page).first().click();
  await expect(page.getByRole("button", { name: "تماس با سازنده" })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("heading", { name: "به دنبال چه هستید؟" })).toBeVisible();
  await cards(page).first().click();
  await expect(page.getByRole("button", { name: "تماس با سازنده" })).toBeVisible();
  await menu(page).getByRole("link", { name: "پیام‌ها" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("گفت‌وگوهای شما با سازندگان");
  await expect.poll(() => arrangement(page)).not.toBe(home);
  const { frames, moving } = await seen(page);
  expect(frames).toBeGreaterThan(30);
  expect(moving).toBe(0);
  await expect(band(page)).toHaveAttribute("data-phase", "settled");
});

test("a ساخته saved in another tab is not lost", async ({ page, context }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "گنجه‌ی من" })).toBeVisible();
  await page.getByRole("link", { name: "گشتی در بازارچه" }).click();
  await expect(cards(page)).toHaveCount(24);
  const other = await context.newPage();
  await other.goto("/items/gaz");
  await other.getByRole("button", { name: "در گنجه‌ی من بگذار" }).click();
  await expect(other.getByRole("button", { name: "در گنجه‌ی شماست" })).toBeVisible();

  await page.locator('main a[href="/items/sohan"]').click();
  await page.getByRole("button", { name: "در گنجه‌ی من بگذار" }).click();
  await page.goto("/ganjeh");
  await expect(cards(page)).toHaveCount(2);
  expect(await names(page)).toEqual(["/items/sohan", "/items/gaz"]);
});

for (const already of [false, true]) {
  test(`the way to a پیشکش from below brings focus to the question${already ? " that is already open" : ""}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto(already ? "/?gift=who" : "/");
    await page.waitForLoadState("networkidle");
    await page.getByRole("link", { name: "پیشکش مناسب را پیدا کن" }).focus();
    await page.keyboard.press("Enter");
    const question = page.getByRole("heading", { name: "پیشکش برای کیست؟" });
    await expect(question).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("region", { name: "پیشکش برای کیست؟" })).toContainText("مادر");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "مادر" })).toBeFocused();
  });
}

test("on a phone, three more gifts start where the خریدار is looking", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/?for=friend&max=any");
  await page.waitForLoadState("networkidle");
  await page.getByRole("link", { name: "سه‌تای دیگر" }).click();
  await expect(page).toHaveURL(/page=2/);
  const title = page.getByRole("heading", { name: "پیشکش برای دوست، با هر بهایی" });
  await expect(title).toBeFocused();
  await expect(title).toBeInViewport({ ratio: 1 });
});

test("pressing the filter that is already on does not add a step to Back", async ({ page }) => {
  await page.goto("/items");
  const pottery = page.getByRole("link", { name: "سفال", exact: true });
  await pottery.click();
  await expect(page).toHaveURL(/category=pottery/);
  await pottery.click();
  await page.goBack();
  await expect(page).toHaveURL(/\/items$/);
});
