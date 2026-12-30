/** The three main sections, in menu order. */
export const SECTIONS = [
  { id: "bazaar", href: "/", label: "بازارچه" },
  { id: "messages", href: "/messages", label: "پیام‌ها" },
  { id: "hojreh", href: "/my-hojreh", label: "حجره‌ی من" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];
