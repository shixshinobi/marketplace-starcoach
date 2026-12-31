import { describe, expect, it } from "vitest";
import type { Answers } from "./itemForm";
import {
  answer,
  createMyHojreh,
  type MyHojreh,
  myItems,
  myMaker,
  publish,
  readMyHojreh,
  remove,
  saveEdit,
  startEdit,
} from "./myHojreh";

const jug: Answers = {
  photo: "/photos/x-480.webp",
  name: "تنگ",
  category: "pottery",
  baha: 350,
  readiness: "ready",
  shipping: "city",
};
const maker = { name: "نسرین", city: "rasht", phone: "09123456789" } as const;
const empty = readMyHojreh(null);
const now = { id: "my-1", publishedAt: "2026-12-31T10:00:00.000Z" };
const withJug = publish({ ...empty, maker, draft: jug }, now);

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  };
}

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
        shipping: "city",
        publishedAt: now.publishedAt,
      }),
    ]);
  });

  it("does nothing the second time, or before every question is answered", () => {
    expect(publish(withJug, { ...now, id: "my-2" })).toBe(withJug);
    const early: MyHojreh = { ...empty, maker, draft: { ...jug, name: undefined } };
    expect(publish(early, now)).toBe(early);
    const nobody: MyHojreh = { ...empty, draft: jug };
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
    const [item] = myItems(publish({ ...empty, maker, draft: changed }, now));
    expect(item.baha).toBeUndefined();
    expect(item.makingDays).toBeUndefined();
    expect(item.food).toBeUndefined();
    expect(item.description).toBeUndefined();
  });
});

describe("the سازنده", () => {
  it("is a newcomer without a seal or a made-up story, and wears the craft of their first ساخته", () => {
    const both = publish({ ...withJug, draft: { ...jug, category: "textiles" } }, { ...now, id: "my-2" });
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
  const editing = answer(startEdit(withJug, "my-1"), "edit", { baha: 500 });

  it("does not reach the ویترین until it is saved", () => {
    expect(myItems(editing)[0].baha).toBe(350);
    expect(myItems(saveEdit(editing))[0].baha).toBe(500);
    expect(saveEdit(editing).edit).toBeUndefined();
  });

  it("keeps the time it was published, and another ساخته‌ی نیمه‌کاره", () => {
    const saved = saveEdit({ ...editing, draft: { name: "کاسه" } });
    expect(myItems(saved)[0].publishedAt).toBe(now.publishedAt);
    expect(saved.draft).toEqual({ name: "کاسه" });
  });

  it("starts from what is published, not from an edit that was left", () => {
    expect(startEdit(editing, "my-1").edit?.answers.baha).toBe(350);
  });

  it("does not bring back a ساخته that was removed meanwhile", () => {
    const gone = remove(editing, "my-1");
    expect(gone.edit).toBeUndefined();
    expect(myItems(saveEdit({ ...gone, edit: editing.edit }))).toEqual([]);
  });

  it("ignores a ساخته that does not exist", () => {
    expect(startEdit(withJug, "my-9")).toBe(withJug);
  });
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
  one.update((record) => publish({ ...record, draft: { ...jug, name: "کاسه" } }, { ...now, id: "my-2" }));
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

it("keeps an edit that waits for one more answer when the page is opened again", () => {
  const waiting = answer(startEdit(withJug, "my-1"), "edit", { category: "food" });
  expect(readMyHojreh(JSON.parse(JSON.stringify(waiting))).edit?.answers.category).toBe("food");
});
