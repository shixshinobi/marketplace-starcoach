import type { CityId } from "./cities";

/** A سازنده and what a خریدار may know about them. */
export type Maker = {
  id: string;
  name: string;
  city: CityId;
  /** One sentence, for places with little room. */
  tagline: string;
  story: string;
  phone: string;
  /** Out of 5. Missing means تازه‌وارد. */
  score?: number;
  /** Has the مُهر بازارچه. */
  hasSeal: boolean;
};
