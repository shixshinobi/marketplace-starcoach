import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/design-system");
});

test("changing the main colour in one place recolours everything that uses it", async ({ page }) => {
  const swatch = page.getByTestId("swatch-main");
  await expect(swatch).toHaveCSS("background-color", "rgb(15, 111, 123)");
  await page.evaluate(() => document.documentElement.style.setProperty("--main", "rgb(1, 2, 3)"));
  await expect(swatch).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.getByRole("button", { name: "پیدا کن" }).first()).toHaveCSS(
    "background-color",
    "rgb(1, 2, 3)",
  );
});

test("search engines are told to skip the showcase", async ({ page }) => {
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
