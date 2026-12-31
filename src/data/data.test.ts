import { describe, expect, it } from "vitest";
import { CATEGORIES } from "@/lib/categories";
import { findGifts, LIMITS, RECIPIENTS } from "@/lib/gifts";
import { HOME } from "./home";
import { ITEMS } from "./items";
import { findMaker, MAKERS } from "./makers";
import { PHOTO_CREDITS } from "./photoCredits";
import { SAMPLE_PHOTOS } from "./samplePhotos";

it("has 8 makers and 24 items, three from each maker, and no id twice", () => {
  expect(new Set(MAKERS.map(({ id }) => id)).size).toBe(8);
  expect(new Set(ITEMS.map(({ id }) => id)).size).toBe(24);
  for (const maker of MAKERS) {
    expect(ITEMS.filter(({ makerId }) => makerId === maker.id), maker.id).toHaveLength(3);
  }
});

it("fills every category", () => {
  for (const { id } of CATEGORIES) {
    expect(ITEMS.filter(({ category }) => category === id).length, id).toBeGreaterThanOrEqual(3);
  }
});

describe.each(ITEMS.map((item) => [item.id, item] as const))("%s", (_id, item) => {
  it("comes from a maker we know, and from the maker's own city", () => {
    expect(findMaker(item.makerId)?.city).toBe(item.city);
  });
  it("has its own photo with a credit", () => {
    expect(PHOTO_CREDITS).toHaveProperty(item.id);
    expect(item.photo).toBe(`/photos/${item.id}-480.webp`);
  });
  it("says what a خریدار needs to know", () => {
    expect(item.description?.length).toBeGreaterThan(40);
    if (item.category === "food") {
      expect(item.food?.ingredients).toBeTruthy();
      expect(item.food?.keepsFor).toBeTruthy();
    }
    if (item.readiness === "made-to-order") expect(item.makingDays).toBeGreaterThan(0);
    if (item.gift) expect(item.gift.why).toBeTruthy();
  });
});

it("lends sample photos that no other ساخته has", () => {
  expect(SAMPLE_PHOTOS).toHaveLength(4);
  const taken = new Set(ITEMS.map(({ photo }) => photo));
  for (const { id, photo } of SAMPLE_PHOTOS) {
    expect(PHOTO_CREDITS).toHaveProperty(id);
    expect(taken).not.toContain(photo);
  }
});

it("has numbers that cannot ring at anyone's home: they are one digit short", () => {
  for (const { phone } of MAKERS) expect(phone).toMatch(/^09\d{8}$/);
});

it.each(RECIPIENTS.flatMap(({ id: who }) => LIMITS.map(({ id: max }) => [who, max] as const)))(
  "finds at least three gifts for %s up to %s",
  (who, max) => {
    expect(findGifts(ITEMS, { who, max, page: 1 }).shown).toHaveLength(3);
  },
);

it("has a maker with a بها با گفت‌وگو, one that only sends inside the city, and a newcomer", () => {
  expect(ITEMS.some(({ baha }) => baha === undefined)).toBe(true);
  expect(ITEMS.some(({ shipping }) => shipping === "city")).toBe(true);
  expect(MAKERS.some(({ score }) => score === undefined)).toBe(true);
});

it("chooses things for the home page that exist", () => {
  expect(findMaker(HOME.makerOfTheWeek)).toBeDefined();
  expect(HOME.chosen.length).toBe(4);
  for (const id of HOME.chosen) expect(ITEMS.some((item) => item.id === id), id).toBe(true);
});
