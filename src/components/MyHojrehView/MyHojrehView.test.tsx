import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { beforeEach, expect, it } from "vitest";
import { answersIn, type MyHojreh, myHojreh } from "@/lib/myHojreh";
import { sampleAnswers } from "@/lib/sampleItem";
import { MyHojrehView } from "./MyHojrehView";

const jug = sampleAnswers;
const maker = { name: "نسرین", city: "rasht", phone: "0900000000" } as const;
const works = [
  { id: "my-1", publishedAt: "2026-12-30T10:00:00.000Z", answers: jug },
  { id: "my-2", publishedAt: "2026-12-31T10:00:00.000Z", answers: { ...jug, name: "کاسه" } },
];
const show = (record: MyHojreh) => {
  myHojreh.update(() => record);
  return render(<MyHojrehView />);
};
/** The first of them; each RemoveButton has its own for its question. */
const news = () => screen.getAllByRole("status")[0];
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
  show({ works, maker, draft: { answers: { photo: jug.photo, name: "گلدان" } } });
  const half = within(screen.getByRole("region", { name: "ساخته‌ای نیمه‌کاره دارید" }));
  expect(half.getByText("گلدان")).toBeVisible();
  expect(half.getByRole("link", { name: "ادامه" })).toHaveAttribute("href", "/my-hojreh/new");
  expect(screen.getAllByRole("region")[0]).toHaveAccessibleName("ساخته‌ای نیمه‌کاره دارید");
});

it("forgets the answers when starting over", async () => {
  show({ works: [], draft: { answers: { name: "گلدان" } } });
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
  show({ works, maker, edits: { "my-1": { answers: { baha: 900 } } } });
  await userEvent.click(screen.getByRole("link", { name: "ویرایش تنگ" }));
  expect(answersIn(myHojreh.get(), { edit: "my-1" })).toEqual(jug);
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
  expect(news()).toHaveTextContent("«تنگ» از ویترین برداشته شد.");
  // The pressed button is gone with its ساخته.
  expect(news()).toHaveFocus();
  expect(screen.getAllByRole("listitem")).toHaveLength(1);
});

it("goes back to the start after the last one, and still knows who they are", async () => {
  show({ works: works.slice(0, 1), maker });
  await userEvent.click(button("برداشتن تنگ از ویترین"));
  await userEvent.click(button("بله، بردارید"));
  expect(screen.getByRole("link", { name: "ساخته‌ی تازه بگذارید" })).toBeVisible();
  expect(news()).toHaveTextContent("«تنگ» از ویترین برداشته شد.");
  expect(myHojreh.get().maker).toEqual(maker);
});

it("says it again when the next one has the same name", async () => {
  const twins = works.map((work) => ({ ...work, answers: jug }));
  show({ works: [...twins, { ...twins[0], id: "my-3" }], maker });
  for (const left of [2, 1]) {
    await userEvent.click(screen.getAllByRole("button", { name: "برداشتن تنگ از ویترین" })[0]);
    await userEvent.click(button("بله، بردارید"));
    expect(screen.getAllByRole("listitem")).toHaveLength(left);
    expect(news()).toHaveFocus();
  }
});

it("still takes someone for new who told their name but published nothing", async () => {
  show({ works: [], draft: { answers: jug, maker } });
  await userEvent.click(screen.getByRole("link", { name: "از نو" }));
  expect(screen.getByRole("link", { name: "نخستین ساخته را بگذارید" })).toBeVisible();
});
