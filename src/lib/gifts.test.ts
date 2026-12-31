import { describe, expect, it } from "vitest";
import { findGifts, giftUrl, readGiftAnswers } from "./gifts";
import { sampleItem } from "./sampleItem";

const forMother = { suits: ["mother"], why: "یادگاری ماندگار" } as const;
const gift = (id: string, baha: number | undefined, more = {}) =>
  sampleItem({ id, baha, gift: forMother, ...more });
const ids = (found: { shown: { id: string }[] }) => found.shown.map((item) => item.id);

describe("findGifts", () => {
  it("only offers what suits that person", () => {
    const items = [
      gift("a", 100),
      gift("b", 100, { gift: { suits: ["father"], why: "" } }),
      sampleItem({ id: "c" }),
    ];
    expect(ids(findGifts(items, { who: "mother", max: "any", page: 1 }))).toEqual(["a"]);
  });

  it("includes the limit itself, and leaves out what is dearer or has no بها", () => {
    const items = [gift("at", 300), gift("over", 350), gift("talk", undefined)];
    expect(ids(findGifts(items, { who: "mother", max: "300", page: 1 }))).toEqual(["at"]);
  });

  it("offers بها با گفت‌وگو when any بها will do", () => {
    const items = [gift("talk", undefined)];
    expect(ids(findGifts(items, { who: "mother", max: "any", page: 1 }))).toEqual(["talk"]);
  });

  it("gives three at a time, the newest first, and never repeats one", () => {
    const items = [1, 2, 3, 4, 5].map((day) => gift(`g${day}`, 100, { publishedAt: `2026-12-0${day}` }));
    const first = findGifts(items, { who: "mother", max: "any", page: 1 });
    const second = findGifts(items, { who: "mother", max: "any", page: 2 });
    expect(ids(first)).toEqual(["g5", "g4", "g3"]);
    expect(first.hasMore).toBe(true);
    expect(ids(second)).toEqual(["g2", "g1"]);
    expect(second.hasMore).toBe(false);
  });

  it("starts from the beginning for a page past the end", () => {
    const items = ["a", "b", "c", "d"].map((id) => gift(id, 100));
    const found = findGifts(items, { who: "mother", max: "any", page: 9 });
    expect(found).toMatchObject({ page: 1, hasMore: true });
    expect(ids(found)).toEqual(["a", "b", "c"]);
  });

  it("has nothing more after exactly three", () => {
    const items = ["a", "b", "c"].map((id) => gift(id, 100));
    expect(findGifts(items, { who: "mother", max: "any", page: 1 }).hasMore).toBe(false);
  });
});

describe("answers in the address", () => {
  const read = (query: string) => readGiftAnswers(new URLSearchParams(query));

  it("knows which step the خریدار is at", () => {
    expect(read("")).toEqual({ step: "start" });
    expect(read("gift=who")).toEqual({ step: "who" });
    expect(read("for=mother")).toEqual({ step: "max", who: "mother" });
    expect(read("for=mother&max=700")).toEqual({ step: "found", who: "mother", max: "700", page: 1 });
    expect(read("for=mother&max=any&page=2")).toMatchObject({ step: "found", page: 2 });
  });
  it("goes back to the last answer it understands", () => {
    expect(read("for=king&max=700")).toEqual({ step: "start" });
    expect(read("for=mother&max=12")).toEqual({ step: "max", who: "mother" });
    expect(read("for=mother&max=any&page=-3")).toMatchObject({ page: 1 });
    expect(read("for=mother&max=any&page=x")).toMatchObject({ page: 1 });
  });
  it("writes an address that reads back the same", () => {
    for (const answers of [
      { step: "start" },
      { step: "who" },
      { step: "max", who: "friend" },
      { step: "found", who: "friend", max: "300", page: 1 },
      { step: "found", who: "friend", max: "any", page: 3 },
    ] as const) {
      const url = new URL(giftUrl(answers), "http://x");
      expect(url.pathname).toBe("/");
      expect(readGiftAnswers(url.searchParams)).toEqual(answers);
    }
  });
});
