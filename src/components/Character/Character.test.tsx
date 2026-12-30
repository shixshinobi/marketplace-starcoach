import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Character } from "./Character";

const picture = (container: HTMLElement) => container.querySelector("img")!;

it("is skipped by screen readers", () => {
  const { container } = render(<Character pose="golab-ask" size="small" />);
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
  expect(picture(container)).toHaveAttribute("alt", "");
});

it("shows the bust in a leaf when small, and the whole figure otherwise", () => {
  const small = render(<Character pose="golab-ask" size="small" />).container;
  expect(small.querySelector("[data-leaf]")).toBeInTheDocument();
  expect(picture(small).getAttribute("src")).toMatch(/golab-ask-bust\.webp$/);

  const full = render(<Character pose="golab-ask" />).container;
  expect(full.querySelector("[data-leaf]")).toBeNull();
  expect(picture(full).getAttribute("src")).toMatch(/golab-ask\.webp$/);
});

it("never crops ماهرخ and her empty chest", () => {
  const { container } = render(<Character pose="mahrokh-chest" size="small" />);
  expect(container.querySelector("[data-leaf]")).toBeNull();
  expect(picture(container).getAttribute("src")).toMatch(/mahrokh-chest\.webp$/);
});
