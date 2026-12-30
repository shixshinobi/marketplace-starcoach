/** The three main sections, in menu order. */
export const SECTIONS = [
  { id: "bazaar", href: "/", label: "بازارچه" },
  { id: "messages", href: "/messages", label: "پیام‌ها" },
  { id: "hojreh", href: "/my-hojreh", label: "حجره‌ی من" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

/** Whether this is one of the three pages themselves and not a page inside them. */
export const isMainPage = (pathname: string) => SECTIONS.some(({ href }) => href === pathname);

/** The section a page belongs to. Inner pages, such as a ساخته, belong to the bazaar. */
export function sectionOf(pathname: string): SectionId {
  const match = SECTIONS.find(
    ({ href }) => href !== "/" && (pathname === href || pathname.startsWith(`${href}/`)),
  );
  return match?.id ?? "bazaar";
}
