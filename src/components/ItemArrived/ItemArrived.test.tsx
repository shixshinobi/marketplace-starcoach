import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { type MyHojreh, myHojreh } from "@/lib/myHojreh";
import { ItemArrived } from "./ItemArrived";

const record: MyHojreh = {
  works: [{ id: "my-1", publishedAt: "2026-12-31", answers: { name: "کوزه" } }],
};

beforeEach(() => myHojreh.update(() => ({ works: [] })));
afterEach(() => vi.restoreAllMocks());

it("tells the news with focus on it, and the way to the ساخته", () => {
  myHojreh.update(() => record);
  render(<ItemArrived id="my-1" isNew />);
  expect(document.activeElement).toHaveTextContent("«کوزه» به ویترین رسید");
  expect(screen.getByText(/فقط در همین مرورگر دیده می‌شود/)).toBeVisible();
  expect(screen.getByRole("link", { name: "دیدن ساخته" })).toHaveAttribute("href", "/items/my-1");
  expect(screen.getByRole("alert")).toBeEmptyDOMElement();
});

it("warns when the browser had no room for it", () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("full", "QuotaExceededError");
  });
  myHojreh.update(() => record);
  render(<ItemArrived id="my-1" isNew />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName("«کوزه» به ویترین رسید");
  expect(screen.getByRole("alert")).toHaveTextContent(/با بستن یا تازه کردن صفحه از دست/);
});
