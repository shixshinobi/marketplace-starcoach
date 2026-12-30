import { CATEGORY_CHOICES, type CategoryChoice } from "./categories";
import { CITIES, type CityId } from "./cities";
import type { Item } from "./item";

export type Filters = { category?: CategoryChoice; city?: CityId };

/** Whether a خریدار in this city can have the ساخته. */
export const reachesCity = (item: Item, city: CityId) =>
  item.shipping === "iran" || item.city === city;

const isOfCategory = (item: Item, category: CategoryChoice) =>
  category === "crafts" ? item.category !== "food" : item.category === category;

export const filterItems = (items: readonly Item[], { category, city }: Filters) =>
  items.filter(
    (item) =>
      (!category || isOfCategory(item, category)) && (!city || reachesCity(item, city)),
  );

/** Reads the filters from the address; what it does not know is ignored. */
export function readFilters(params: URLSearchParams): Filters {
  const category = CATEGORY_CHOICES.find(({ id }) => id === params.get("category"))?.id;
  const city = CITIES.find(({ id }) => id === params.get("city"))?.id;
  return { ...(category && { category }), ...(city && { city }) };
}

export function listUrl({ category, city }: Filters): string {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (city) params.set("city", city);
  return params.size ? `/items?${params}` : "/items";
}
