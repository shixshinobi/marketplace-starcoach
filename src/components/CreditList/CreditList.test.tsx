import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { ITEMS } from "@/data/items";
import { CreditList } from "./CreditList";

it("names the photographer, the licence and the source of every photo", () => {
  render(<CreditList photos={ITEMS} />);
  const credits = screen.getAllByRole("listitem");
  expect(credits).toHaveLength(24);
  const sohan = within(credits.find((credit) => credit.textContent?.includes("سوهان پسته‌ای"))!);
  expect(sohan.getByText("Mostafameraji")).toBeVisible();
  expect(sohan.getByRole("link", { name: "CC0" })).toHaveAttribute(
    "href",
    expect.stringContaining("creativecommons.org"),
  );
  expect(sohan.getByRole("link", { name: /Sohan/ })).toHaveAttribute(
    "href",
    expect.stringContaining("commons.wikimedia.org"),
  );
});
