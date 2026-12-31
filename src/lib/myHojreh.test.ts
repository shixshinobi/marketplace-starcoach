import { describe, expect, it } from "vitest";
import type { Answers } from "./itemForm";
import { memoryStorage } from "./memoryStorage";
import {
  answer,
  answersIn,
  createMyHojreh,
  type MyHojreh,
  myItems,
  introduce,
  makerIn,
  myMaker,
  publish,
  readMyHojreh,
  remove,
  saveEdit,
  startEdit,
} from "./myHojreh";
import { sampleAnswers } from "./sampleItem";

const jug = sampleAnswers;
const maker = { name: "نسرین", city: "rasht", phone: "09123456789" } as const;
const empty = readMyHojreh(null);
const now = { id: "my-1", publishedAt: "2026-12-31T10:00:00.000Z" };
const withJug = publish({ ...empty, maker, draft: { answers: jug } }, now);


describe("publishing", () => {
  it("turns the ساخته‌ی نیمه‌کاره into one of the works", () => {
    expect(withJug.draft).toBeUndefined();
    expect(myItems(withJug)).toEqual([
      expect.objectContaining({
        id: "my-1",
        name: "تنگ",
        baha: 350,
        makerId: "mine",
        city: "rasht",
        shipping: "iran",
        publishedAt: now.publishedAt,
      }),
    ]);
  });

  it("does nothing the second time, or before every question is answered", () => {
    expect(publish(withJug, { ...now, id: "my-2" })).toBe(withJug);
    const early: MyHojreh = { ...empty, maker, draft: { answers: { ...jug, name: undefined } } };
    expect(publish(early, now)).toBe(early);
    const nobody: MyHojreh = { ...empty, draft: { answers: jug } };
    expect(publish(nobody, now)).toBe(nobody);
  });

  it("leaves out answers that no longer belong to it", () => {
    const changed: Answers = {
      ...jug,
      baha: "talk",
      makingDays: 9,
      ingredients: "سیر",
      keepsFor: "یک سال",
      description: "  ",
    };
    const [item] = myItems(publish({ ...empty, maker, draft: { answers: changed } }, now));
    expect(item.baha).toBeUndefined();
    expect(item.makingDays).toBeUndefined();
    expect(item.food).toBeUndefined();
    expect(item.description).toBeUndefined();
  });
});

describe("the سازنده", () => {
  it("is a newcomer without a seal or a made-up story, and wears the craft of their first ساخته", () => {
    const both = publish({ ...withJug, draft: { answers: { ...jug, category: "textiles" } } }, { ...now, id: "my-2" });
    expect(myMaker(both)).toEqual({
      id: "mine",
      ...maker,
      craft: "tiles",
      hasSeal: false,
    });
  });

  it("does not exist before they say who they are", () => {
    expect(myMaker(empty)).toBeUndefined();
  });
});

describe("editing", () => {
  const slot = { edit: "my-1" };
  const editing = answer(withJug, slot, { baha: 500 });

  it("does not reach the ویترین until it is saved", () => {
    expect(answersIn(editing, slot).baha).toBe(500);
    expect(myItems(editing)[0].baha).toBe(350);
    expect(myItems(saveEdit(editing, "my-1"))[0].baha).toBe(500);
    expect(saveEdit(editing, "my-1").edits).toEqual({});
  });

  it("keeps who the سازنده is until then too, for every ساخته", () => {
    const moved = introduce(editing, slot, { ...maker, city: "tabriz" });
    expect(makerIn(moved, slot)?.city).toBe("tabriz");
    expect(myItems(moved)[0].city).toBe("rasht");
    expect(myItems(saveEdit(moved, "my-1"))[0].city).toBe("tabriz");
  });

  it("keeps the time it was published, and another ساخته‌ی نیمه‌کاره", () => {
    const saved = saveEdit({ ...editing, draft: { answers: { name: "کاسه" } } }, "my-1");
    expect(myItems(saved)[0].publishedAt).toBe(now.publishedAt);
    expect(saved.draft).toEqual({ answers: { name: "کاسه" } });
  });

  it("leaves the edit of another ساخته alone", () => {
    const two = publish({ ...editing, draft: { answers: jug } }, { ...now, id: "my-2" });
    const both = answer(two, { edit: "my-2" }, { baha: 900 });
    expect(answersIn(both, slot).baha).toBe(500);
    expect(answersIn(saveEdit(both, "my-2"), slot).baha).toBe(500);
  });

  it("starts from what is published, not from an edit that was left", () => {
    expect(answersIn(startEdit(editing, "my-1"), slot).baha).toBe(350);
  });

  it("does not bring back a ساخته that was removed meanwhile", () => {
    const gone = remove(editing, "my-1");
    expect(gone.edits).toEqual({});
    expect(myItems(saveEdit(answer(gone, slot, { baha: 1 }), "my-1"))).toEqual([]);
  });

  it("waits for one more answer when the page is opened again", () => {
    const waiting = answer(withJug, slot, { category: "food" });
    const opened = readMyHojreh(JSON.parse(JSON.stringify(waiting)));
    expect(answersIn(opened, slot).category).toBe("food");
    expect(saveEdit(opened, "my-1")).toBe(opened);
  });
});

it("knows a new سازنده only once they have published", () => {
  const told = introduce({ ...empty, draft: { answers: jug } }, "draft", maker);
  expect(makerIn(told, "draft")).toEqual(maker);
  expect(told.maker).toBeUndefined();
  expect(publish(told, now).maker).toEqual(maker);
  expect(publish(told, now).works).toHaveLength(1);
});

it("still knows the سازنده after the last ساخته is removed", () => {
  const left = remove(withJug, "my-1");
  expect(myItems(left)).toEqual([]);
  expect(left.maker).toEqual(maker);
});

it("does not lose or bring back a ساخته that another tab has published or removed", () => {
  const storage = memoryStorage();
  const [one, other] = [0, 0].map(() => createMyHojreh(() => storage));
  one.update(() => withJug);
  expect(other.get().works).toHaveLength(1);
  one.update((record) => publish({ ...record, draft: { answers: { ...jug, name: "کاسه" } } }, { ...now, id: "my-2" }));
  other.update((record) => remove(record, "my-1"));
  expect(myItems(one.get()).map(({ name }) => name)).toEqual(["کاسه"]);
});

it.each([null, "text", 5, [], { works: "no" }, { works: [null, { id: 1 }] }])(
  "starts empty from broken data (%j)",
  (broken) => {
    expect(readMyHojreh(broken)).toEqual({ works: [] });
  },
);

it("drops only what is broken", () => {
  const half = { id: "my-3", publishedAt: "2026-12-31", answers: { name: "ناقص" } };
  const saved = { ...withJug, maker: { ...maker, city: "paris" }, works: [half, ...withJug.works] };
  const record = readMyHojreh(saved);
  expect(record.works.map(({ id }) => id)).toEqual(["my-1"]);
  expect(record.maker).toBeUndefined();
});
