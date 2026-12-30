import { describe, expect, it } from "vitest";
import { filterItems, listUrl, readFilters } from "./browse";
import type { Item } from "./item";
import { sampleItem } from "./sampleItem";

const pickles = sampleItem({ id: "pickles", category: "food", city: "rasht", shipping: "city" });
const jam = sampleItem({ id: "jam", category: "food", city: "hamedan", shipping: "iran" });
const jug = sampleItem({ id: "jug", category: "pottery", city: "lalejin", shipping: "iran" });
const ring = sampleItem({ id: "ring", category: "jewellery", city: "neyshabur", shipping: "iran" });
const ITEMS = [pickles, jam, jug, ring];
const ids = (items: Item[]) => items.map((item) => item.id);

describe("filterItems", () => {
  it("keeps everything without filters", () => {
    expect(ids(filterItems(ITEMS, {}))).toEqual(["pickles", "jam", "jug", "ring"]);
  });
  it("keeps one category", () => {
    expect(ids(filterItems(ITEMS, { category: "pottery" }))).toEqual(["jug"]);
  });
  it("counts everything but food as a craft", () => {
    expect(ids(filterItems(ITEMS, { category: "crafts" }))).toEqual(["jug", "ring"]);
  });
  it("drops what does not reach the city", () => {
    expect(ids(filterItems(ITEMS, { city: "tabriz" }))).toEqual(["jam", "jug", "ring"]);
  });
  it("keeps what is only sent inside the city for a خریدار who lives there", () => {
    expect(ids(filterItems(ITEMS, { city: "rasht" }))).toContain("pickles");
  });
  it("joins both filters", () => {
    expect(ids(filterItems(ITEMS, { category: "food", city: "tabriz" }))).toEqual(["jam"]);
  });
});

describe("filters in the address", () => {
  const read = (query: string) => readFilters(new URLSearchParams(query));

  it("reads the category and the city", () => {
    expect(read("category=pottery&city=tabriz")).toEqual({ category: "pottery", city: "tabriz" });
  });
  it("ignores values it does not know", () => {
    expect(read("category=cars&city=paris")).toEqual({});
  });
  it("writes an address that reads back the same", () => {
    expect(listUrl({})).toBe("/items");
    expect(listUrl({ category: "crafts" })).toBe("/items?category=crafts");
    expect(listUrl({ category: "food", city: "yazd" })).toBe("/items?category=food&city=yazd");
  });
});
