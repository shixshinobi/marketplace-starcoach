import { type Item, newestFirst } from "./item";

type Picks = { makerOfTheWeek: string; chosen: readonly string[] };

/** What stands in each section of the home page. */
export function homeSections(items: readonly Item[], { makerOfTheWeek, chosen }: Picks) {
  const newest = newestFirst(items);
  const above = {
    chosen: chosen.flatMap((id) => items.find((item) => item.id === id) ?? []),
    ofTheWeek: newest.filter(({ makerId }) => makerId === makerOfTheWeek).slice(0, 3),
    fresh: newest.slice(0, 4),
  };
  // The last two sections would mostly repeat the newest, so they pass over what was shown above.
  const seen = new Set(Object.values(above).flat());
  const next = (belongs: (item: Item) => boolean) => {
    const found = newest.filter((item) => belongs(item) && !seen.has(item)).slice(0, 4);
    for (const item of found) seen.add(item);
    return found;
  };
  const food = next(({ category }) => category === "food");
  return { ...above, gifts: next(({ gift }) => gift !== undefined), food };
}
