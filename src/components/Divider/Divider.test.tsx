import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { BrandMark } from "@/components/BrandMark/BrandMark";
import { Divider } from "./Divider";

it("draws the divider and brand mark in palette colours, unseen by screen readers", () => {
  const { container } = render(
    <>
      <Divider />
      <BrandMark />
    </>,
  );
  for (const svg of container.querySelectorAll("svg")) {
    expect(svg).toHaveAttribute("aria-hidden", "true");
    const fills = [...svg.querySelectorAll("[fill]")].map((node) => node.getAttribute("fill"));
    expect(fills.some((fill) => fill?.startsWith("var(--"))).toBe(true);
    expect(fills.every((fill) => /^(var\(--|url\(#|none)/.test(fill ?? ""))).toBe(true);
  }
  expect(screen.queryAllByRole("img")).toHaveLength(0);
});

it("lets two dividers share a page without mixing their patterns", () => {
  const { container } = render(
    <>
      <Divider />
      <Divider />
    </>,
  );
  const ids = [...container.querySelectorAll("pattern")].map((pattern) => pattern.id);
  expect(new Set(ids).size).toBe(2);
});
