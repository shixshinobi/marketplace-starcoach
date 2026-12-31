import { describe, expect, it } from "vitest";
import * as crafts from "./crafts";

const { SHAMSEH, ...units } = crafts;
const points = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
/** How far a shape reaches from left to right. */
const reach = (shape: crafts.Unit["shapes"][number]) => {
  if (shape.kind === "ellipse") return [shape.cx - shape.rx, shape.cx + shape.rx];
  const xs = points(shape.d).filter((_, i) => i % 2 === 0);
  return [Math.min(...xs), Math.max(...xs)];
};

describe.each(Object.entries(units))("%s", (_name, { width, height, shapes }) => {
  it("covers its whole unit first", () => {
    const covered = shapes.filter((shape) => shape.kind === "path").map(reach);
    expect(Math.min(...covered.map(([left]) => left))).toBeLessThanOrEqual(0);
    expect(Math.max(...covered.map(([, right]) => right))).toBeGreaterThanOrEqual(width);
    expect(height).toBeGreaterThan(0);
  });

  it("has no seam: what is cut at one side goes on at the other", () => {
    const spans = shapes.map((shape) => ({ span: reach(shape), colour: shape.colour }));
    const cut = spans.filter(({ span: [left, right] }) => left < -1.5 && right > 0.5);
    for (const { span, colour } of cut) {
      const twin = spans.some(
        (other) =>
          other.colour === colour &&
          Math.abs(other.span[0] - span[0] - width) < 0.1 &&
          Math.abs(other.span[1] - span[1] - width) < 0.1,
      );
      expect(twin, `${colour} at ${span}`).toBe(true);
    }
  });
});

it("keeps the shamseh inside its frame", () => {
  for (const shape of SHAMSEH) {
    const [left, right] = reach(shape);
    expect(left).toBeGreaterThanOrEqual(0);
    expect(right).toBeLessThanOrEqual(200);
  }
});
