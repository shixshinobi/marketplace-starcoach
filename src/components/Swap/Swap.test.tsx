import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Swap } from "./Swap";

it("keeps both in place, but only the shown one has a name", () => {
  const button = (isSecond: boolean) => (
    <button type="button">
      <Swap isSecond={isSecond} first="بگذار" second="گذاشته شد" />
    </button>
  );
  const { rerender } = render(button(false));
  const kept = screen.getByText("گذاشته شد");
  expect(screen.getByRole("button")).toHaveAccessibleName("بگذار");
  rerender(button(true));
  expect(screen.getByRole("button")).toHaveAccessibleName("گذاشته شد");
  // The same element: a new one could not go over from the old look.
  expect(screen.getByText("گذاشته شد")).toBe(kept);
});
