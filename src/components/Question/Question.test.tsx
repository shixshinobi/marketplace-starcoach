import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ITEMS } from "@/data/items";
import type { GiftAnswers } from "@/lib/gifts";
import { sampleItem } from "@/lib/sampleItem";
import { Question } from "./Question";

const show = (answers: GiftAnswers, items = ITEMS) =>
  render(<Question answers={answers} items={items} />);
const hrefs = () => screen.getAllByRole("link").map((a) => [a.textContent, a.getAttribute("href")]);

it("begins with four answers, three of which lead to the list", () => {
  show({ step: "start" });
  expect(screen.getByRole("heading")).toHaveTextContent("به دنبال چه هستید؟");
  expect(hrefs()).toEqual([
    ["پیشکشی برای عزیزی", "/?gift=who"],
    ["یادگاری برای خودم", "/items?category=crafts"],
    ["خوراک خانگی", "/items?category=food"],
    ["گشتی در بازارچه", "/items"],
  ]);
});

it("asks one thing at a time", () => {
  show({ step: "who" });
  expect(screen.getByRole("heading")).toHaveTextContent("پیشکش برای کیست؟");
  expect(hrefs()[0]).toEqual(["مادر", "/?for=mother"]);
  expect(screen.queryByText("هر بهایی")).not.toBeInTheDocument();
});

it("then asks for the limit, for that person", () => {
  show({ step: "max", who: "mother" });
  expect(screen.getByRole("heading")).toHaveTextContent("برای مادر، تا چه بهایی؟");
  expect(hrefs()).toContainEqual(["تا ۷۰۰ هزار تومان", "/?for=mother&max=700"]);
});

it("shows three gifts, each with its reason", () => {
  show({ step: "found", who: "mother", max: "700", page: 1 });
  expect(screen.getByRole("heading")).toHaveTextContent("پیشکش برای مادر، تا ۷۰۰ هزار تومان");
  const gifts = screen.getAllByRole("listitem");
  expect(gifts).toHaveLength(3);
  expect(gifts[0]).toHaveTextContent("هر صبح با نخستین چای به یاد شما می‌افتد.");
  expect(screen.getByRole("link", { name: "سه‌تای دیگر" })).toHaveAttribute(
    "href",
    "/?for=mother&max=700&page=2",
  );
  expect(screen.getByRole("link", { name: "از نو بپرسید" })).toHaveAttribute("href", "/?gift=who");
});

it("offers no more gifts than there are", () => {
  const gift = { suits: ["mother"], why: "دلیل" } as const;
  const items = [1, 2, 3, 4, 5].map((n) => sampleItem({ id: `g${n}`, name: `پیشکش ${n}`, gift }));
  show({ step: "found", who: "mother", max: "any", page: 2 }, items);
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(screen.queryByRole("link", { name: "سه‌تای دیگر" })).not.toBeInTheDocument();
});

it("does not leave the خریدار alone when nothing is found", () => {
  show({ step: "found", who: "mother", max: "300", page: 1 }, []);
  expect(screen.getByText(/چنین پیشکشی هنوز/)).toBeVisible();
  expect(screen.getByRole("link", { name: "از نو بپرسید" })).toBeVisible();
});
