import { expect, it } from "vitest";
import { HOME } from "@/data/home";
import { ITEMS } from "@/data/items";
import { homeSections } from "./homeSections";

const home = homeSections(ITEMS, HOME);
const ids = (items: { id: string }[]) => items.map(({ id }) => id);

it("fills each section with three or four", () => {
  for (const items of Object.values(home)) {
    expect(items.length).toBeGreaterThanOrEqual(3);
    expect(items.length).toBeLessThanOrEqual(4);
  }
});

it("shows the newest of all as fresh, from new to old", () => {
  expect(ids(home.fresh)).toEqual(["blue-mug", "sohan", "mixed-pickle", "brass-earrings"]);
});

it("keeps to each section's own kind", () => {
  expect(ids(home.chosen)).toEqual(HOME.chosen);
  expect(home.ofTheWeek.every(({ makerId }) => makerId === HOME.makerOfTheWeek)).toBe(true);
  expect(home.gifts.every(({ gift }) => gift)).toBe(true);
  expect(home.food.every(({ category }) => category === "food")).toBe(true);
});

it("does not repeat above things in the last two sections", () => {
  const above = new Set(ids([...home.chosen, ...home.ofTheWeek, ...home.fresh]));
  const below = ids([...home.gifts, ...home.food]);
  expect(below.filter((id) => above.has(id))).toEqual([]);
  expect(new Set(below).size).toBe(below.length);
});
