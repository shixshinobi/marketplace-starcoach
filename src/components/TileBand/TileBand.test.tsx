import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { SECTIONS } from "@/lib/sections";
import { TileBand } from "./TileBand";

const tilesInOrder = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>("[data-tile]")]
    .sort((a, b) => Number(a.style.order) - Number(b.style.order))
    .map((tile) => tile.dataset.tile);

it.each(SECTIONS.map((s) => s.id))("shows all 14 tiles once in %s", (section) => {
  const { container } = render(<TileBand section={section} />);
  const tiles = tilesInOrder(container);
  expect(tiles).toHaveLength(14);
  expect(new Set(tiles).size).toBe(14);
});

it("arranges the same tiles differently in each section", () => {
  const arrangements = SECTIONS.map(({ id }) =>
    tilesInOrder(render(<TileBand section={id} />).container).join(),
  );
  expect(new Set(arrangements).size).toBe(3);
});

it("is skipped by screen readers", () => {
  const { container } = render(<TileBand section="bazaar" />);
  expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
});
