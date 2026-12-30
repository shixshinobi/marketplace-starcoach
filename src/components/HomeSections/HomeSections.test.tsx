import { render, screen, within } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
import { HOME } from "@/data/home";
import { ITEMS } from "@/data/items";
import { findMaker } from "@/data/makers";
import { homeSections } from "@/lib/homeSections";
import { HomeSections } from "./HomeSections";

beforeEach(() => {
  const maker = findMaker(HOME.makerOfTheWeek)!;
  render(<HomeSections sections={homeSections(ITEMS, HOME)} maker={maker} />);
});
const section = (name: string) => within(screen.getByRole("region", { name }));

it("keeps its five sections in their order", () => {
  expect(screen.getAllByRole("heading", { level: 2 }).map((title) => title.textContent)).toEqual([
    "سرِ گنجه",
    "استادکار هفته",
    "تازه از حجره‌ها",
    "چشم‌روشنی",
    "سفره‌ی خانگی",
  ]);
});

it("introduces the maker of the week and leads to her hojreh", () => {
  const week = section("استادکار هفته");
  expect(week.getByRole("heading", { level: 3 })).toHaveTextContent("مریم، نیشابور");
  expect(week.getByRole("link", { name: "حجره‌ی مریم" })).toHaveAttribute("href", "/hojreh/maryam");
  expect(week.getByText("مرد خردمند هنرپیشه را")).toBeVisible();
});

it("leads on from each section to more of its kind", () => {
  const more = (name: string, link: string) => section(name).getByRole("link", { name: link });
  expect(more("تازه از حجره‌ها", "همه‌ی ساخته‌ها")).toHaveAttribute("href", "/items");
  expect(more("چشم‌روشنی", "پیشکش مناسب را پیدا کن")).toHaveAttribute("href", "/?gift=who");
  expect(more("سفره‌ی خانگی", "همه‌ی خوراک‌ها")).toHaveAttribute("href", "/items?category=food");
});
