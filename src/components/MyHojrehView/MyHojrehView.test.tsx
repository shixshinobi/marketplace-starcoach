import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { beforeEach, expect, it } from "vitest";
import type { Answers } from "@/lib/itemForm";
import { type MyHojreh, myHojreh } from "@/lib/myHojreh";
import { MyHojrehView } from "./MyHojrehView";

const jug: Answers = {
  photo: "/photos/x-480.webp",
  name: "تنگ",
  category: "pottery",
  baha: 350,
  readiness: "ready",
  shipping: "iran",
};
const maker = { name: "نسرین", city: "rasht", phone: "0900000000" } as const;
const works = [
  { id: "my-1", publishedAt: "2026-12-30T10:00:00.000Z", answers: jug },
  { id: "my-2", publishedAt: "2026-12-31T10:00:00.000Z", answers: { ...jug, name: "کاسه" } },
];
const show = (record: MyHojreh) => {
  myHojreh.update(() => record);
  return render(<MyHojrehView />);
};
const button = (name: string) => screen.getByRole("button", { name });

beforeEach(() => myHojreh.update(() => ({ works: [] })));

it("welcomes someone new, with one thing to do", () => {
  show({ works: [] });
  expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName("هنرتان را به بازارچه بیاورید");
  expect(screen.getAllByRole("link")).toHaveLength(1);
  expect(screen.getByRole("link", { name: "نخستین ساخته را بگذارید" })).toHaveAttribute(
    "href",
    "/my-hojreh/new",
  );
});

it("does not take anyone for new before it has looked", () => {
  expect(renderToString(<MyHojrehView />)).not.toContain("هنرتان را");
});

it("offers to go on with a ساخته‌ی نیمه‌کاره, before anything else", () => {
  show({ works, maker, draft: { photo: jug.photo, name: "گلدان" } });
  const half = within(screen.getByRole("region", { name: "ساخته‌ای نیمه‌کاره دارید" }));
  expect(half.getByText("گلدان")).toBeVisible();
  expect(half.getByRole("link", { name: "ادامه" })).toHaveAttribute("href", "/my-hojreh/new");
  expect(screen.getAllByRole("region")[0]).toHaveAccessibleName("ساخته‌ای نیمه‌کاره دارید");
});

it("forgets the answers when starting over", async () => {
  show({ works: [], draft: { name: "گلدان" } });
  await userEvent.click(screen.getByRole("link", { name: "از نو" }));
  expect(myHojreh.get().draft).toBeUndefined();
});

it("shows the works, the newest first, with their own buttons", () => {
  show({ works, maker });
  expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName("حجره‌ی نسرین");
  expect(screen.getByRole("link", { name: "حجره از نگاه خریدار" })).toHaveAttribute("href", "/hojreh/mine");
  expect(screen.getByRole("link", { name: "ساخته‌ی تازه بگذارید" })).toHaveAttribute("href", "/my-hojreh/new");
  const list = screen.getAllByRole("listitem");
  expect(list.map((item) => within(item).getAllByRole("link")[0].getAttribute("href"))).toEqual([
    "/items/my-2",
    "/items/my-1",
  ]);
  expect(screen.getByRole("link", { name: "ویرایش تنگ" })).toHaveAttribute("href", "/my-hojreh/edit?item=my-1");
});

it("starts an edit from what is published", async () => {
  show({ works, maker, edit: { id: "my-1", answers: { ...jug, baha: 900 } } });
  await userEvent.click(screen.getByRole("link", { name: "ویرایش تنگ" }));
  expect(myHojreh.get().edit).toEqual({ id: "my-1", answers: jug });
});

it("asks once before it removes, and gives focus back when it stays", async () => {
  show({ works, maker });
  await userEvent.click(button("برداشتن تنگ از ویترین"));
  expect(screen.getByText("«تنگ» از ویترین برداشته شود؟")).toHaveFocus();
  expect(myHojreh.get().works).toHaveLength(2);
  await userEvent.click(button("بماند"));
  expect(button("برداشتن تنگ از ویترین")).toHaveFocus();
  expect(myHojreh.get().works).toHaveLength(2);
});

it("removes it and says so", async () => {
  show({ works, maker });
  await userEvent.click(button("برداشتن تنگ از ویترین"));
  await userEvent.click(button("بله، بردارید"));
  expect(screen.getByText("«تنگ» از ویترین برداشته شد.")).toHaveAttribute("role", "status");
  // The pressed button is gone with its ساخته.
  expect(screen.getByText("«تنگ» از ویترین برداشته شد.")).toHaveFocus();
  expect(screen.getAllByRole("listitem")).toHaveLength(1);
});

it("goes back to the start after the last one, and still knows who they are", async () => {
  show({ works: works.slice(0, 1), maker });
  await userEvent.click(button("برداشتن تنگ از ویترین"));
  await userEvent.click(button("بله، بردارید"));
  expect(screen.getByRole("link", { name: "ساخته‌ی تازه بگذارید" })).toBeVisible();
  expect(screen.getByText("«تنگ» از ویترین برداشته شد.")).toHaveAttribute("role", "status");
  expect(myHojreh.get().maker).toEqual(maker);
});
