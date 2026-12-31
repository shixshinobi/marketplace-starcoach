import type { Item } from "./item";
import type { Answers } from "./itemForm";

/** A plain ساخته for tests; give only what the test is about. */
export const sampleItem = (given: Partial<Item> = {}): Item => ({
  id: "sample",
  name: "کاسه‌ی آبی",
  baha: 250,
  readiness: "ready",
  makerId: "yousef",
  city: "lalejin",
  category: "pottery",
  description: "کاسه‌ای کوچک برای ماست و ترشی.",
  shipping: "iran",
  publishedAt: "2026-12-01",
  ...given,
});

/** Every answer that a plain ساخته needs, for tests. */
export const sampleAnswers = {
  photo: "/photos/x-480.webp",
  name: "تنگ",
  category: "pottery",
  baha: 350,
  readiness: "ready",
  shipping: "iran",
} as const satisfies Answers;
