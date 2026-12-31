import { render } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { AppFrame } from "./AppFrame";

const leave = vi.fn();
const address = { query: "" };
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(address.query),
}));
vi.mock("@/motion/usePatternMotion", () => ({
  usePatternMotion: () => ({ phase: "settled", section: "bazaar", leave }),
}));

beforeEach(() => {
  leave.mockClear();
  address.query = "";
});

it("does not take its own start for an answer, which would call back a page on its way", () => {
  address.query = "for=mother";
  render(<AppFrame>page</AppFrame>);
  expect(leave).not.toHaveBeenCalled();
});

it("tells the pattern that we stay when an answer changes the query", () => {
  const { rerender } = render(<AppFrame>page</AppFrame>);
  address.query = "for=mother";
  rerender(<AppFrame>page</AppFrame>);
  expect(leave).toHaveBeenCalledExactlyOnceWith("bazaar");
});
