import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { findMaker } from "@/data/makers";
import type { Item } from "@/lib/item";
import { sampleItem } from "@/lib/sampleItem";
import { ItemView } from "./ItemView";

const show = (item: Item, items: Item[] = [item]) =>
  render(<ItemView item={item} maker={findMaker(item.makerId)!} items={items} />);

it("says how long a سفارشی takes", () => {
  show(sampleItem({ readiness: "made-to-order", makingDays: 10 }));
  expect(screen.getByText("سفارشی")).toBeVisible();
  expect(screen.getByText("۱۰ روزه آماده می‌شود")).toBeVisible();
});

it("does not speak of waiting for an آماده", () => {
  show(sampleItem());
  expect(screen.getByText("آماده")).toBeVisible();
  expect(screen.queryByText(/روزه آماده/)).not.toBeInTheDocument();
});

it("warns before the contact button when it is only sent inside the city", () => {
  show(sampleItem({ makerId: "narges", city: "rasht", shipping: "city" }));
  const warning = screen.getByText("فقط در رشت فرستاده می‌شود");
  const button = screen.getByRole("button", { name: "تماس با سازنده" });
  expect(warning.compareDocumentPosition(button)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
});

it("says what a food is made of and how long it keeps", () => {
  show(sampleItem({ category: "food", food: { ingredients: "سیر، سرکه", keepsFor: "یک سال" } }));
  expect(screen.getByText("سیر، سرکه")).toBeVisible();
  expect(screen.getByText("یک سال")).toBeVisible();
});

it("leads to the maker's hojreh and shows up to three other works, never this one", () => {
  const items = ["a", "b", "c", "d", "e"].map((id) => sampleItem({ id, name: `ساخته ${id}` }));
  const stranger = sampleItem({ id: "x", name: "ساخته x", makerId: "maryam" });
  show(items[0], [stranger, ...items]);
  expect(screen.getByRole("link", { name: "حجره‌ی یوسف" })).toHaveAttribute("href", "/hojreh/yousef");
  const others = within(screen.getByRole("region", { name: "ساخته‌های دیگر یوسف" }));
  expect(others.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
    "/items/b",
    "/items/c",
    "/items/d",
  ]);
});

it("leaves the other works out when there are none", () => {
  show(sampleItem());
  expect(screen.queryByRole("region", { name: /ساخته‌های دیگر/ })).not.toBeInTheDocument();
});

it("leaves no gap where a description is missing", () => {
  const { container } = show(sampleItem({ description: undefined }));
  expect([...container.querySelectorAll("p")].filter((p) => !p.textContent)).toEqual([]);
});
