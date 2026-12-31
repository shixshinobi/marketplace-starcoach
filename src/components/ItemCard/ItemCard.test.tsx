import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import type { CardItem } from "@/lib/item";
import { ItemCard } from "./ItemCard";

const jug: CardItem = {
  id: "jug",
  name: "تنگ سفالی",
  baha: 350,
  photo: "/samples/jug.svg",
};

it("is one link to the ساخته, read once with its name and بها", () => {
  render(<ItemCard item={jug} />);
  const link = screen.getByRole("link");
  expect(link).toHaveAttribute("href", "/items/jug");
  expect(link).toHaveAccessibleName("تنگ سفالی ۳۵۰ هزار تومان");
  expect(screen.getAllByText("تنگ سفالی")).toHaveLength(1);
});

it("says بها با گفت‌وگو when there is no بها", () => {
  render(<ItemCard item={{ ...jug, baha: undefined }} />);
  expect(screen.getByRole("link")).toHaveAccessibleName("تنگ سفالی بها با گفت‌وگو");
});

it("shows a motif when there is no photo", () => {
  const { container } = render(<ItemCard item={{ ...jug, photo: undefined }} />);
  expect(container.querySelector("img")).toBeNull();
  expect(container.querySelector("[data-fallback]")).toBeInTheDocument();
});

it("swaps a broken photo for a motif and keeps the text", () => {
  const { container } = render(<ItemCard item={jug} />);
  fireEvent.error(container.querySelector("img")!);
  expect(container.querySelector("[data-fallback]")).toBeInTheDocument();
  expect(screen.getByRole("link")).toHaveAccessibleName("تنگ سفالی ۳۵۰ هزار تومان");
});

it("lets the browser pick a photo that fits the card", () => {
  const photoSet = "/photos/jug-480.webp 480w, /photos/jug-800.webp 800w";
  const { container } = render(<ItemCard item={{ ...jug, photo: "/photos/jug-480.webp", photoSet }} />);
  const image = container.querySelector("img")!;
  expect(image).toHaveAttribute("srcset", photoSet);
  expect(image).toHaveAttribute("sizes");
});
