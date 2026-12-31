export const CATEGORIES = [
  { id: "jewellery", label: "زیورآلات" },
  { id: "pottery", label: "سفال" },
  { id: "textiles", label: "بافته‌ها" },
  { id: "wood-leather", label: "چوب و چرم" },
  { id: "decor", label: "تزئینات خانه" },
  { id: "food", label: "خوراک خانگی" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

/** What the list can be narrowed to: one category, or every craft together. */
export type CategoryChoice = CategoryId | "crafts";

export const CATEGORY_CHOICES: readonly { id: CategoryChoice; label: string }[] = [
  { id: "crafts", label: "همه‌ی صنایع دستی" },
  ...CATEGORIES,
];
