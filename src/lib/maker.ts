import type { CityId } from "./cities";

/** What a سازنده is known by; each has its own pattern. */
export const CRAFTS = ["girih", "tiles", "kilim", "khatam", "termeh", "ghalamkar"] as const;
export type Craft = (typeof CRAFTS)[number];

/** A سازنده and what a خریدار may know about them. */
export type Maker = {
  id: string;
  name: string;
  city: CityId;
  /** Its pattern stands where their picture would be. */
  craft: Craft;
  /** One sentence, for places with little room. */
  tagline?: string;
  /** Missing until they write one. */
  story?: string;
  phone: string;
  /** Out of 5. Missing means تازه‌وارد. */
  score?: number;
  /** Has the مُهر بازارچه. */
  hasSeal: boolean;
};
