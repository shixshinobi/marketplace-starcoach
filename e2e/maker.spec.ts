import { expect, type Page, test } from "@playwright/test";
import sharp from "sharp";
import { arrangement, isWhole } from "./pattern";

const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name });
const question = (page: Page, name: string) => page.getByRole("heading", { level: 2, name });
const cards = (page: Page) => page.locator('main a[href^="/items/"]');

/** A photo as a phone writes it: large, lying on its side, and with the place it was taken. */
const phonePhoto = async () => {
  // Blue above and red below, once it stands upright.
  const half = { width: 2000, height: 3000, channels: 3 as const };
  const red = await sharp({ create: { ...half, background: "#d00000" } }).png().toBuffer();
  return sharp({ create: { ...half, width: 4000, background: "#0000d0" } })
    .composite([{ input: red, left: 2000, top: 0 }])
    .withExif({ IFD0: { Make: "SecretPhone" }, IFD3: { GPSLatitude: "35/1 41/1 0/1", GPSLatitudeRef: "N" } })
    .withMetadata({ orientation: 6 })
    .jpeg()
    .toBuffer();
};

async function answerAll(page: Page, name: string) {
  await button(page, "عکس نمونه، کاسه‌ی سفالی سبز").click();
  await page.getByLabel("نام ساخته").fill(name);
  await page.keyboard.press("Enter");
  await button(page, "سفال").click();
  await page.getByLabel("بها به هزار تومان").fill("۳۵۰");
  await page.keyboard.press("Enter");
  await button(page, "آماده است").click();
  await button(page, /^فقط در/).click();
}

async function introduce(page: Page) {
  await page.getByLabel("نام شما").fill("نسرین");
  await page.getByLabel("شهر شما").selectOption({ label: "رشت" });
  await button(page, "شماره‌ی نمونه بگذار").click();
  await button(page, "ادامه").click();
}

async function publish(page: Page, name: string) {
  await page.goto("/my-hojreh/new");
  await answerAll(page, name);
  const isNew = question(page, "خریدار شما را چگونه بشناسد؟");
  const preview = question(page, "در ویترین چنین دیده می‌شود");
  await expect(isNew.or(preview)).toBeVisible();
  if (await isNew.isVisible()) await introduce(page);
  await button(page, "گذاشتن در ویترین").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(`«${name}» به ویترین رسید`);
}

test("a new سازنده gets from the home page to the ویترین", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  const home = await arrangement(page);
  await page.getByRole("link", { name: "ساخته‌تان را بگذارید" }).click();
  await expect(page.getByRole("navigation").getByRole("link", { name: "حجره‌ی من" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect.poll(() => arrangement(page)).not.toBe(home);
  await expect.poll(() => isWhole(page)).toBe(true);
  await page.getByRole("link", { name: "نخستین ساخته را بگذارید" }).click();
  await answerAll(page, "کاسه‌ی نسرین");
  await introduce(page);
  await button(page, "گذاشتن در ویترین").click();
  await page.getByRole("link", { name: "رفتن به بازارچه" }).click();
  const fresh = page.getByRole("region", { name: "تازه از حجره‌ها" }).getByRole("listitem");
  await expect(fresh.first()).toContainText("کاسه‌ی نسرین");

  await fresh.first().getByRole("link").click();
  await expect(page.getByText("فقط در رشت فرستاده می‌شود")).toBeVisible();
  await page.getByRole("link", { name: "حجره‌ی نسرین" }).click();
  await expect(page.getByText("تازه‌وارد")).toBeVisible();
  await page.goto("/items?category=pottery&city=rasht");
  await expect(cards(page).first()).toContainText("کاسه‌ی نسرین");
  await page.goto("/items?category=pottery&city=tabriz");
  await expect(cards(page)).toHaveCount(3);
  await page.goto("/items");
  await expect(page.getByText("۲۵ ساخته")).toBeVisible();
});

test("a سازنده gets from the home page to the ویترین without a mouse", async ({ page }) => {
  test.slow(); // every stop on the way is one press of Tab
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  /** Goes on with Tab until it stands on this control. */
  const reach = async (name: string | RegExp, role: "button" | "link" | "textbox" | "combobox" = "button") => {
    const target = page.getByRole(role, { name });
    await expect(target).toBeVisible();
    for (let i = 0; i < 80; i++) {
      if (await target.evaluate((el) => el === document.activeElement)) return;
      await page.keyboard.press("Tab");
    }
    throw new Error(`Tab does not reach ${name}`);
  };
  await reach("ساخته‌تان را بگذارید", "link");
  await page.keyboard.press("Enter");
  await reach("نخستین ساخته را بگذارید", "link");
  await page.keyboard.press("Enter");
  await reach("عکس نمونه، مربای خانگی");
  await page.keyboard.press("Enter");
  await expect(question(page, "نامش را چه می‌گذارید؟")).toBeFocused();
  await reach("نام ساخته", "textbox");
  await page.keyboard.type("مربای تمشک");
  await page.keyboard.press("Enter");
  await reach("خوراک خانگی");
  await page.keyboard.press("Enter");
  await reach("با خریدار گفت‌وگو می‌کنم");
  await page.keyboard.press("Enter");
  await reach("آماده است");
  await page.keyboard.press("Enter");
  await reach("به همه‌ی ایران");
  await page.keyboard.press("Enter");
  await reach("مواد", "textbox");
  await page.keyboard.type("تمشک، شکر");
  await reach("ماندگاری", "textbox");
  await page.keyboard.type("سه ماه در یخچال");
  await page.keyboard.press("Enter");
  await reach("نام شما", "textbox");
  await page.keyboard.type("نسرین");
  await reach("شهر شما", "combobox");
  while (!(await page.getByRole("combobox").evaluate((el: HTMLSelectElement) => el.value === "rasht"))) {
    await page.keyboard.press("ArrowDown");
  }
  await reach("شماره‌ی نمونه بگذار");
  await page.keyboard.press("Enter");
  await reach("ادامه");
  await page.keyboard.press("Enter");
  await expect(page.getByText("سه ماه در یخچال")).toBeVisible();
  await reach("گذاشتن در ویترین");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("«مربای تمشک» به ویترین رسید");
  await reach("رفتن به بازارچه", "link");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("region", { name: "تازه از حجره‌ها" }).getByRole("listitem").first(),
  ).toContainText("مربای تمشک");
});

test("a phone's photo is made small, stands upright, forgets its place and goes nowhere", async ({ page }) => {
  await page.goto("/my-hojreh/new");
  await page.waitForLoadState("networkidle");
  const sent: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET" || !request.url().startsWith("http://localhost")) sent.push(request.url());
  });
  await page.getByLabel(/عکس خودتان/).setInputFiles({
    name: "IMG_1.jpg",
    mimeType: "image/jpeg",
    buffer: await phonePhoto(),
  });
  await expect(question(page, "نامش را چه می‌گذارید؟")).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage["my-hojreh"]).draft.answers.photo as string);
  expect(saved.length).toBeLessThan(280_000);
  const bytes = Buffer.from(saved.split(",")[1], "base64");
  const { width, height, exif, orientation } = await sharp(bytes).metadata();
  expect([width, height]).toEqual([750, 1000]);
  expect(exif).toBeUndefined();
  expect(orientation).toBeUndefined();
  const at = async (top: number) =>
    [...(await sharp(bytes).extract({ left: 300, top, width: 1, height: 1 }).raw().toBuffer())];
  const [above, below] = [await at(100), await at(900)];
  expect(above[2]).toBeGreaterThan(150);
  expect(below[0]).toBeGreaterThan(150);
  expect(sent).toEqual([]);
});

test("a file that is no photo is refused, and the next one is taken", async ({ page }) => {
  await page.goto("/my-hojreh/new");
  const input = page.getByLabel(/عکس خودتان/);
  await input.setInputFiles({ name: "a.jpg", mimeType: "image/jpeg", buffer: Buffer.from("not a photo") });
  await expect(page.getByText("این فایل باز نشد. عکس دیگری انتخاب کنید.")).toBeVisible();
  await expect(question(page, "عکس ساخته را بگذارید")).toBeVisible();
  await input.setInputFiles({ name: "b.jpg", mimeType: "image/jpeg", buffer: await phonePhoto() });
  await expect(question(page, "نامش را چه می‌گذارید؟")).toBeVisible();
});

test("Back goes one question back with its answer, and a reload loses nothing", async ({ page }) => {
  await page.goto("/my-hojreh/new");
  await button(page, "عکس نمونه، انگشتر نقره").click();
  await page.getByLabel("نام ساخته").fill("انگشتر");
  await page.keyboard.press("Enter");
  await button(page, "زیورآلات").click();
  await expect(question(page, "بهای «انگشتر» چند است؟")).toBeVisible();
  await page.reload();
  await expect(question(page, "بهای «انگشتر» چند است؟")).toBeVisible();

  await page.goBack();
  await expect(button(page, "زیورآلات")).toHaveAttribute("aria-pressed", "true");
  await page.goBack();
  await expect(page.getByLabel("نام ساخته")).toHaveValue("انگشتر");
  await page.goBack();
  await expect(question(page, "عکس ساخته را بگذارید")).toBeVisible();

  await page.goto("/my-hojreh/new?step=shipping");
  await expect(question(page, "بهای «انگشتر» چند است؟")).toBeVisible();
  await expect(page).toHaveURL(/step=baha/);
});

test("a ساخته‌ی نیمه‌کاره waits in حجره‌ی من, to go on or to start over", async ({ page }) => {
  await page.goto("/my-hojreh/new");
  await button(page, "عکس نمونه، انگشتر نقره").click();
  await page.getByLabel("نام ساخته").fill("انگشتر");
  await page.keyboard.press("Enter");
  await expect(question(page, "در کدام دسته است؟")).toBeVisible();
  await page.getByRole("navigation").getByRole("link", { name: "حجره‌ی من" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ساخته‌ای نیمه‌کاره دارید");
  await page.getByRole("link", { name: "ادامه" }).click();
  await expect(question(page, "در کدام دسته است؟")).toBeVisible();
  await page.goto("/my-hojreh");
  await page.getByRole("link", { name: "از نو" }).click();
  await expect(question(page, "عکس ساخته را بگذارید")).toBeVisible();
  await expect(button(page, "همین عکس خوب است")).toHaveCount(0);
});

test("Back after publishing does not publish again", async ({ page }) => {
  await publish(page, "کاسه");
  await page.goBack();
  await expect(page.getByRole("heading", { level: 2 })).toBeVisible();
  await page.goForward();
  await page.goto("/my-hojreh");
  await expect(page.getByRole("region", { name: "ساخته‌های شما" }).getByRole("listitem")).toHaveCount(1);
  await page.goto("/items");
  await expect(page.getByText("۲۵ ساخته")).toBeVisible();
});

test("the news of a published ساخته does not flash the first question", async ({ page }) => {
  await page.goto("/my-hojreh/new");
  await answerAll(page, "کاسه");
  await introduce(page);
  await expect(question(page, "در ویترین چنین دیده می‌شود")).toBeVisible();
  await page.evaluate(() => {
    const w = window as unknown as { flashed: boolean };
    w.flashed = false;
    new MutationObserver(() => {
      if (document.body.textContent?.includes("عکس ساخته را بگذارید")) w.flashed = true;
    }).observe(document.body, { subtree: true, childList: true, characterData: true });
  });
  await button(page, "گذاشتن در ویترین").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("«کاسه» به ویترین رسید");
  await expect(page).toHaveURL(/done=my-/);
  expect(await page.evaluate(() => (window as unknown as { flashed: boolean }).flashed)).toBe(false);
});

test("a second ساخته asks nothing about the سازنده, and an edit waits for its button", async ({ page }) => {
  await publish(page, "کاسه");
  await publish(page, "بشقاب");
  await page.getByRole("navigation").getByRole("link", { name: "حجره‌ی من" }).click();
  await page.getByRole("link", { name: "ویرایش کاسه" }).click();
  await page.getByRole("link", { name: "عوض کردن بها" }).click();
  await page.getByLabel("بها به هزار تومان").fill("۵۰۰");
  await page.keyboard.press("Enter");
  await expect(question(page, "در ویترین چنین دیده می‌شود")).toBeVisible();
  await expect(page.getByText("۵۰۰ هزار تومان")).toBeVisible();
  const other = await page.context().newPage();
  await other.goto("/items");
  await expect(cards(other).nth(1)).toContainText("۳۵۰ هزار تومان");

  await page.reload();
  await expect(page.getByText("۵۰۰ هزار تومان")).toBeVisible();
  await button(page, "ثبت تغییرها").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("تغییرها در ویترین است");
  await expect(cards(other).nth(1)).toContainText("۵۰۰ هزار تومان");
  await expect(cards(other).nth(0)).toContainText("بشقاب");
});

test("an edit that was left changes nothing", async ({ page }) => {
  await publish(page, "کاسه");
  await page.goto("/my-hojreh");
  await page.getByRole("link", { name: "ویرایش کاسه" }).click();
  await page.getByRole("link", { name: "عوض کردن بها" }).click();
  await page.getByLabel("بها به هزار تومان").fill("۵۰۰");
  await page.keyboard.press("Enter");
  await expect(question(page, "در ویترین چنین دیده می‌شود")).toBeVisible();
  await expect(page.getByText("۵۰۰ هزار تومان")).toBeVisible();
  await page.goto("/my-hojreh");
  await expect(cards(page).first()).toContainText("۳۵۰ هزار تومان");
  await page.getByRole("link", { name: "ویرایش کاسه" }).click();
  await expect(page.getByText("۳۵۰ هزار تومان")).toBeVisible();
});

test("the welcome for a new سازنده never flashes for one who has works", async ({ page }) => {
  await publish(page, "کاسه");
  await page.addInitScript(() => {
    const w = window as unknown as { welcomed: boolean };
    w.welcomed = false;
    new MutationObserver(() => {
      if (document.body?.innerText.includes("هنرتان را به بازارچه بیاورید")) w.welcomed = true;
    }).observe(document, { subtree: true, childList: true, characterData: true });
  });
  await page.goto("/my-hojreh");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("حجره‌ی نسرین");
  expect(await page.evaluate(() => (window as unknown as { welcomed: boolean }).welcomed)).toBe(false);
});

for (const path of ["/items/my-nothing", "/hojreh/mine", "/my-hojreh/edit?item=my-nothing"]) {
  test(`${path} is not found in a browser that does not have it`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("این صفحه را پیدا نکردیم");
  });
}

/** Leaves no room in this browser at all. */
const fillStorage = (page: Page) =>
  page.evaluate(() => {
    let size = 4_000_000;
    let n = 0;
    while (size > 0) {
      try {
        localStorage.setItem(`filler-${n++}`, "x".repeat(size));
      } catch {
        size = Math.floor(size / 2);
      }
    }
  });

test("a full browser says so, and taking an old ساخته away in another tab makes room", async ({ page }) => {
  await page.goto("/my-hojreh/new");
  await answerAll(page, "بشقاب");
  await introduce(page);
  await page.getByLabel("توضیح ساخته (اختیاری)").fill("دست‌ساز و سبز. ".repeat(40));
  await button(page, "گذاشتن در ویترین").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("«بشقاب» به ویترین رسید");

  await page.goto("/my-hojreh/new");
  await answerAll(page, "کاسه");
  await expect(question(page, "در ویترین چنین دیده می‌شود")).toBeVisible();
  await fillStorage(page);
  await page.getByLabel("توضیح ساخته (اختیاری)").fill("دست‌ساز و سبز. ".repeat(20));
  await button(page, "گذاشتن در ویترین").click();
  const warning = page.getByText(/این مرورگر جایی برای نگه داشتن/);
  await expect(warning).toBeVisible();

  const other = await page.context().newPage();
  await other.goto("/my-hojreh");
  await button(other, "برداشتن بشقاب از ویترین").click();
  await button(other, "بله، بردارید").click();
  await expect(cards(other)).toHaveCount(1);
  await expect(cards(other)).toContainText("کاسه");
  await expect(warning).toHaveCount(0);

  // Only a page opened anew tells what was really kept.
  await page.goto("/");
  await expect(
    page.getByRole("region", { name: "تازه از حجره‌ها" }).getByRole("listitem").first(),
  ).toContainText("کاسه");
});

test("two tabs edit two ساخته at once, and neither loses its changes", async ({ page }) => {
  await publish(page, "کاسه");
  await publish(page, "بشقاب");
  const other = await page.context().newPage();
  const edit = async (tab: Page, name: string, baha: string) => {
    await tab.goto("/my-hojreh");
    await tab.getByRole("link", { name: `ویرایش ${name}` }).click();
    await tab.getByRole("link", { name: "عوض کردن بها" }).click();
    await tab.getByLabel("بها به هزار تومان").fill(baha);
    await tab.keyboard.press("Enter");
    await expect(question(tab, "در ویترین چنین دیده می‌شود")).toBeVisible();
    await expect(tab.getByText(`${baha} هزار تومان`)).toBeVisible();
  };
  await edit(page, "کاسه", "۵۰۰");
  await edit(other, "بشقاب", "۶۰۰");
  // Once both are still, nothing is written any more.
  const record = () => page.evaluate(() => localStorage["my-hojreh"]);
  const before = await record();
  await page.waitForTimeout(500);
  expect(await record()).toBe(before);

  await button(page, "ثبت تغییرها").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("تغییرها در ویترین است");
  await button(other, "ثبت تغییرها").click();
  await expect(other.getByRole("heading", { level: 1 })).toHaveText("تغییرها در ویترین است");
  await page.goto("/my-hojreh");
  await expect(cards(page).nth(0)).toContainText("۶۰۰ هزار تومان");
  await expect(cards(page).nth(1)).toContainText("۵۰۰ هزار تومان");
});

test("a new introduction waits for the button", async ({ page }) => {
  await publish(page, "کاسه");
  await page.goto("/my-hojreh");
  await page.getByRole("link", { name: "ویرایش کاسه" }).click();
  await page.getByRole("link", { name: "عوض کردن معرفی شما" }).click();
  await page.getByLabel("نام شما").fill("پروین");
  await button(page, "ادامه").click();
  await expect(page.getByText("پروین، رشت")).toBeVisible();
  const other = await page.context().newPage();
  await other.goto("/hojreh/mine");
  await expect(other.getByRole("heading", { level: 1 })).toHaveText("حجره‌ی نسرین");
  await button(page, "ثبت تغییرها").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("تغییرها در ویترین است");
  await expect(other.getByRole("heading", { level: 1 })).toHaveText("حجره‌ی پروین");
});

test("a wide photo of their own is shown from one end to the other", async ({ page }) => {
  const end = await sharp({ create: { width: 80, height: 900, channels: 3, background: "#d00000" } })
    .png()
    .toBuffer();
  const wide = await sharp({ create: { width: 1600, height: 900, channels: 3, background: "#0000d0" } })
    .composite([
      { input: end, left: 0, top: 0 },
      { input: end, left: 1520, top: 0 },
    ])
    .jpeg()
    .toBuffer();
  await page.goto("/my-hojreh/new");
  await page.getByLabel(/عکس خودتان/).setInputFiles({ name: "w.jpg", mimeType: "image/jpeg", buffer: wide });
  await page.getByLabel("نام ساخته").fill("گلیم");
  await page.keyboard.press("Enter");
  await button(page, "بافته‌ها").click();
  await button(page, "با خریدار گفت‌وگو می‌کنم").click();
  await button(page, "آماده است").click();
  await button(page, "به همه‌ی ایران").click();
  await introduce(page);
  const photo = page.locator("[data-frame] img").first();
  await expect(photo).toBeVisible();
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running"));
  const { data, info } = await sharp(await photo.screenshot()).raw().toBuffer({ resolveWithObject: true });
  const middle = Math.floor(info.height / 2) * info.width;
  const isRed = (x: number) => {
    const at = (middle + x) * info.channels;
    return data[at] > 150 && data[at + 2] < 100;
  };
  expect(isRed(5)).toBe(true);
  expect(isRed(info.width - 6)).toBe(true);
});

test("long words without a space push nothing out of a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => {
    const long = "گلدان‌سفالی‌لعاب‌دار".repeat(4);
    const answers = {
      photo: "/photos/sample-jam-480.webp",
      name: long,
      category: "food",
      baha: 1250,
      readiness: "ready",
      shipping: "city",
      ingredients: long,
      keepsFor: long,
      description: long.repeat(3),
    };
    const maker = { name: long, city: "rasht", phone: "09123456789" };
    const works = [{ id: "my-1", publishedAt: "2026-12-31T10:00:00.000Z", answers }];
    localStorage.setItem("my-hojreh", JSON.stringify({ maker, works, draft: { answers } }));
  });
  for (const path of [
    "/",
    "/items/my-1",
    "/hojreh/mine",
    "/my-hojreh",
    "/my-hojreh/new?step=baha",
    "/my-hojreh/new?step=preview",
    "/my-hojreh/edit?item=my-1",
    "/my-hojreh/new?done=my-1",
  ]) {
    await page.goto(path);
    await expect(page.getByText(/گلدان‌سفالی/).first()).toBeAttached();
    const outside = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("main *")]
        .filter((el) => !el.closest(".visually-hidden") && el.textContent?.trim())
        .filter((el) => {
          const box = el.getBoundingClientRect();
          return box.width > 0 && (box.left < -1 || box.right > document.documentElement.clientWidth + 1);
        })
        .map((el) => `${el.tagName}.${el.className}`),
    );
    expect(outside, path).toEqual([]);
  }
});

test("a double tap answers one question, and «پرسش قبل» leads back", async ({ page }) => {
  await page.goto("/my-hojreh/new");
  await button(page, "عکس نمونه، انگشتر نقره").click();
  await page.getByLabel("نام ساخته").fill("انگشتر");
  await page.keyboard.press("Enter");
  await button(page, "زیورآلات").click();
  await button(page, "با خریدار گفت‌وگو می‌کنم").click();
  await button(page, "آماده است").dblclick();
  await expect(question(page, "به کجا می‌فرستید؟")).toBeVisible();
  await page.getByRole("link", { name: "پرسش قبل" }).click();
  await expect(question(page, "آماده است یا به سفارش می‌سازید؟")).toBeFocused();
  await expect(button(page, "آماده است")).toHaveAttribute("aria-pressed", "true");
});
