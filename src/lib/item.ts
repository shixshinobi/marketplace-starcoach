import type { CategoryId } from "./categories";
import type { CityId } from "./cities";
import type { RecipientId } from "./gifts";

export type Readiness = "ready" | "made-to-order";

/** A ساخته: one handmade or home-made thing from one سازنده. */
export type Item = {
  id: string;
  name: string;
  /** In thousands of toman. Missing means بها با گفت‌وگو. */
  baha?: number;
  photo?: string;
  /** The same photo in more sizes, for `srcset`. */
  photoSet?: string;
  readiness: Readiness;
  /** How long a سفارشی takes. */
  makingDays?: number;
  makerId: string;
  /** Where its سازنده lives. */
  city: CityId;
  category: CategoryId;
  description?: string;
  /** محدوده‌ی ارسال: all of Iran, or only the سازنده's own city. */
  shipping: "iran" | "city";
  /** When it came to the ویترین, as YYYY-MM-DD. */
  publishedAt: string;
  /** For خوراک خانگی. */
  food?: { ingredients: string; keepsFor: string };
  /** Makes it a چشم‌روشنی: who it suits, and why. */
  gift?: { suits: readonly RecipientId[]; why: string };
};

/** What a card needs to know. */
export type CardItem = Pick<Item, "id" | "name" | "baha" | "photo" | "photoSet">;

export const newestFirst = (items: readonly Item[]) =>
  [...items].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

/** Everything from one سازنده, the newest first. */
export const worksOf = (makerId: string, items: readonly Item[]) =>
  newestFirst(items.filter((item) => item.makerId === makerId));
