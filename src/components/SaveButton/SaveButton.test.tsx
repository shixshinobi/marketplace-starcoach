import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it } from "vitest";
import { ganjeh } from "@/lib/ganjeh";
import { SaveButton } from "./SaveButton";

beforeEach(() => {
  for (const id of ganjeh.ids()) ganjeh.toggle(id);
});

it("puts the ساخته in the گنجه and says so, then takes it out again", async () => {
  render(<SaveButton itemId="jug" />);
  const press = () => userEvent.click(screen.getByRole("button"));
  expect(screen.getByRole("button")).toHaveAccessibleName("در گنجه‌ی من بگذار");
  await press();
  expect(screen.getByRole("button")).toHaveAccessibleName("در گنجه‌ی شماست");
  expect(screen.getByText("در گنجه‌ی شما گذاشته شد")).toHaveAttribute("role", "status");
  expect(ganjeh.ids()).toEqual(["jug"]);
  await press();
  expect(screen.getByRole("button")).toHaveAccessibleName("در گنجه‌ی من بگذار");
  expect(screen.getByText("از گنجه‌ی شما برداشته شد")).toHaveAttribute("role", "status");
  expect(ganjeh.ids()).toEqual([]);
});

it("shows a chest that takes the star in and gives it back, but stands still until it is pressed", async () => {
  ganjeh.toggle("ring");
  const { container } = render(<SaveButton itemId="ring" />);
  const chest = () => container.querySelector("[data-chest]");
  expect(chest()).toHaveAttribute("data-chest", "full");
  expect(chest()).not.toHaveAttribute("data-move");
  await userEvent.click(screen.getByRole("button"));
  expect(chest()).toHaveAttribute("data-chest", "empty");
  expect(chest()).toHaveAttribute("data-move", "out");
  await userEvent.click(screen.getByRole("button"));
  expect(chest()).toHaveAttribute("data-chest", "full");
  expect(chest()).toHaveAttribute("data-move", "in");
});

it("knows a ساخته that is already there", () => {
  ganjeh.toggle("ring");
  render(<SaveButton itemId="ring" />);
  expect(screen.getByRole("button")).toHaveAccessibleName("در گنجه‌ی شماست");
  expect(screen.getAllByRole("status").every((news) => news.textContent === "")).toBe(true);
});
