import type { Item } from "./item";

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
