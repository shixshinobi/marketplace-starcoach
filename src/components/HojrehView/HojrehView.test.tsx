import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { ITEMS } from "@/data/items";
import { findMaker } from "@/data/makers";
import { HojrehView } from "./HojrehView";

const show = (id: string) => render(<HojrehView maker={findMaker(id)!} items={ITEMS} />);

it("shows the maker's story and all their works, and nobody else's", () => {
  show("narges");
  expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName("حجره‌ی نرگس");
  expect(screen.getByText(/دستورها از مادربزرگش مانده است/)).toBeVisible();
  const works = within(screen.getByRole("region", { name: "هنر نرگس" }));
  expect(works.getAllByRole("link").map((link) => link.getAttribute("href")).sort()).toEqual([
    "/items/fruit-leather",
    "/items/garlic-pickle",
    "/items/mixed-pickle",
  ]);
});

it("shows the score with what it means, and the seal apart from it", () => {
  show("narges");
  expect(screen.getByText("۴٫۸ از ۵")).toBeVisible();
  expect(screen.getByText(/رضایت خریداران/)).toBeVisible();
  expect(screen.getByText("مُهر بازارچه")).toBeVisible();
  expect(screen.getByText(/هویت سازنده و کارگاه یا آشپزخانه/)).toBeVisible();
});

it("calls a maker without a score a newcomer, with no number", () => {
  show("aida");
  expect(screen.getByText("تازه‌وارد")).toBeVisible();
  expect(screen.queryByText(/از ۵/)).not.toBeInTheDocument();
});

it("does not make a warning out of a missing seal", () => {
  show("golnar");
  expect(screen.getByText("۴٫۵ از ۵")).toBeVisible();
  expect(screen.queryByText(/مُهر/)).not.toBeInTheDocument();
});

it.each([
  ["aida", "termeh"],
  ["elaheh", "khatam"],
  ["golnar", "kilim"],
  ["yousef", "tiles"],
])("gives %s a piece of their own craft, %s", (id, craft) => {
  const { container } = show(id);
  expect(container.querySelector("[data-craft]")).toHaveAttribute("data-craft", craft);
});
