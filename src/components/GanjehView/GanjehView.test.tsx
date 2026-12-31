import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { beforeEach, expect, it } from "vitest";
import { ITEMS } from "@/data/items";
import { ganjeh } from "@/lib/ganjeh";
import { GanjehLink } from "@/components/GanjehLink/GanjehLink";
import { GanjehView } from "./GanjehView";

beforeEach(() => {
  for (const id of ganjeh.ids()) ganjeh.toggle(id);
});

it("shows the saved items, the last one first, and drops one that is gone", () => {
  for (const id of ["blue-mug", "no-longer-here", "sohan"]) ganjeh.toggle(id);
  render(<GanjehView items={ITEMS} />);
  expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
    "/items/sohan",
    "/items/blue-mug",
  ]);
});

it("points an empty گنجه to the bazaar", () => {
  render(<GanjehView items={ITEMS} />);
  expect(screen.getByText(/هنوز چیزی در گنجه نگذاشته‌اید/)).toBeVisible();
  expect(screen.getByRole("link", { name: "گشتی در بازارچه" })).toHaveAttribute("href", "/items");
});

it("says on the home page how many are saved, and no zero", () => {
  const { rerender } = render(<GanjehLink items={ITEMS} />);
  expect(screen.getByRole("link")).toHaveAccessibleName("گنجه‌ی من");
  ganjeh.toggle("sohan");
  ganjeh.toggle("gaz");
  rerender(<GanjehLink items={ITEMS} />);
  expect(screen.getByRole("link")).toHaveAccessibleName("گنجه‌ی من، ۲ ساخته");
  expect(screen.getByRole("link")).toHaveAttribute("href", "/ganjeh");
});

it("does not count one that is gone", () => {
  for (const id of ["no-longer-here", "sohan"]) ganjeh.toggle(id);
  render(<GanjehLink items={ITEMS} />);
  expect(screen.getByRole("link")).toHaveAccessibleName("گنجه‌ی من، ۱ ساخته");
});

it("does not call the گنجه empty before it could look inside", () => {
  expect(renderToString(<GanjehView items={ITEMS} />)).not.toContain("هنوز چیزی");
});
