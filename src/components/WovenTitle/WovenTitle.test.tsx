import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { WovenTitle } from "./WovenTitle";

it("is read as one sentence", () => {
  render(<WovenTitle>گفت‌وگوهای شما با هنرمندان</WovenTitle>);
  expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "گفت‌وگوهای شما با هنرمندان",
  );
});

it("moves whole words, so joined letters stay joined", () => {
  const { container } = render(<WovenTitle>گفت‌وگوهای شما با هنرمندان</WovenTitle>);
  const words = [...container.querySelectorAll("span")].map((span) => span.textContent);
  expect(words).toEqual(["گفت‌وگوهای", "شما", "با", "هنرمندان"]);
});
