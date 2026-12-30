import { describe, expect, it } from "vitest";
import { boteh, brandMark, kilim, khatam, type Shape, star } from "./geometry";

const COLOURS = ["main", "surface", "accent"] as const;

/** The furthest a shape can reach, from its own numbers. */
function extent(shape: Shape): number[] {
  if (shape.kind === "ellipse") {
    const reach = Math.max(shape.rx, shape.ry);
    return [shape.cx - reach, shape.cx + reach, shape.cy - reach, shape.cy + reach];
  }
  const half = (shape.width ?? 0) / 2;
  return (shape.d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number).flatMap((n) => [n - half, n + half]);
}

describe("star", () => {
  it("starts at the top and alternates outer and inner points", () => {
    expect(star({ points: 4, outer: 10, inner: 5, cx: 0, cy: 0 })).toBe(
      "M0 -10L3.54 -3.54L10 0L3.54 3.54L0 10L-3.54 3.54L-10 0L-3.54 -3.54Z",
    );
  });
});

describe.each([
  ["khatam", khatam],
  ["kilim", kilim],
  ["boteh", boteh],
] as const)("%s", (_name, motif) => {
  it("is drawn the same way every time", () => {
    expect(motif(COLOURS)).toEqual(motif(COLOURS));
  });
  it("stays inside its 100 by 100 frame", () => {
    const numbers = motif(COLOURS).flatMap(extent);
    expect(numbers.length).toBeGreaterThan(0);
    expect(Math.min(...numbers)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...numbers)).toBeLessThanOrEqual(100);
  });
  it("only uses the colours it is given", () => {
    const used = new Set(motif(COLOURS).map((shape) => shape.colour));
    expect([...used].every((colour) => (COLOURS as readonly string[]).includes(colour))).toBe(true);
  });
});

it("keeps the brand mark inside its frame", () => {
  const numbers = brandMark().flatMap(extent);
  expect(Math.min(...numbers)).toBeGreaterThanOrEqual(0);
  expect(Math.max(...numbers)).toBeLessThanOrEqual(100);
});
