import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ITEMS } from "@/data/items";
import { sampleItem } from "@/lib/sampleItem";
import { Browse } from "./Browse";

it("shows everything, the newest first, and says how many", () => {
  render(<Browse items={ITEMS} filters={{}} onCity={() => {}} />);
  expect(screen.getByRole("status")).toHaveTextContent("۲۴ ساخته");
  const cards = screen.getAllByRole("link").filter((a) => a.getAttribute("href")?.match(/^\/items\/./));
  expect(cards).toHaveLength(24);
  expect(cards[0]).toHaveAttribute("href", "/items/blue-mug");
});

it("marks the chosen category, and keeps the city in the other choices", () => {
  render(<Browse items={ITEMS} filters={{ category: "pottery", city: "tabriz" }} onCity={() => {}} />);
  expect(screen.getByRole("status")).toHaveTextContent("سفال، ۳ ساخته که به تبریز می‌رسد");
  expect(screen.getByRole("link", { name: "سفال" })).toHaveAttribute("aria-current", "true");
  expect(screen.getByRole("link", { name: "بافته‌ها" })).not.toHaveAttribute("aria-current");
  expect(screen.getByRole("link", { name: "بافته‌ها" })).toHaveAttribute(
    "href",
    "/items?category=textiles&city=tabriz",
  );
  expect(screen.getByRole("link", { name: "همه" })).toHaveAttribute("href", "/items?city=tabriz");
});

it("tells which city was chosen, or none", async () => {
  const onCity = vi.fn();
  render(<Browse items={ITEMS} filters={{ city: "tabriz" }} onCity={onCity} />);
  const cities = screen.getByRole("combobox", { name: "به کدام شهر برسد؟" });
  expect(cities).toHaveDisplayValue("تبریز");
  await userEvent.selectOptions(cities, "رشت");
  expect(onCity).toHaveBeenLastCalledWith("rasht");
  await userEvent.selectOptions(cities, "همه‌ی شهرها");
  expect(onCity).toHaveBeenLastCalledWith(undefined);
});

it("offers a way out of an empty result that drops both filters", () => {
  render(
    <Browse items={[sampleItem()]} filters={{ category: "food", city: "yazd" }} onCity={() => {}} />,
  );
  expect(screen.getByText(/چنین ساخته‌ای هنوز به بازارچه نرسیده/)).toBeVisible();
  expect(screen.getByRole("link", { name: "همه‌ی ساخته‌ها" })).toHaveAttribute("href", "/items");
});

it("has news for a screen reader when another category has as many", () => {
  const show = (category: "jewellery" | "pottery") => (
    <Browse items={ITEMS} filters={{ category }} onCity={() => {}} />
  );
  const { rerender } = render(show("jewellery"));
  expect(screen.getByRole("status")).toHaveTextContent("زیورآلات، ۳ ساخته");
  rerender(show("pottery"));
  expect(screen.getByRole("status")).toHaveTextContent("سفال، ۳ ساخته");
});
