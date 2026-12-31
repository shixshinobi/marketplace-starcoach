import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { PatternBand } from "./PatternBand";

it("is one drawing at rest, without loose pieces", () => {
  const { container } = render(<PatternBand section="bazaar" />);
  expect(container.querySelectorAll("[data-still]")).toHaveLength(1);
  expect(container.querySelectorAll("[data-piece]")).toHaveLength(0);
});

it("comes apart while the next page is on its way", () => {
  const { container } = render(<PatternBand section="bazaar" phase="waiting" />);
  expect(container.querySelectorAll('[data-piece="kilim"]')).toHaveLength(1);
  expect(container.querySelectorAll("[data-piece]").length).toBeGreaterThan(20);
});

it("is skipped by screen readers", () => {
  const { container } = render(<PatternBand section="bazaar" />);
  expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
});
