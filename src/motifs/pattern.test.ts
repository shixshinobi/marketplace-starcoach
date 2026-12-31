import { expect, it } from "vitest";
import { PATTERN } from "./pattern";

const { width, height, shapes: field, pieces } = PATTERN;
const points = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

it("joins all three motifs in one unit: girih stars, a flower of six botehs and woven kilim", () => {
  const { stars, flowers, kilim } = pieces;
  expect(stars).toHaveLength(2);
  expect(flowers).toHaveLength(2);
  expect(flowers[0].shapes.filter((shape) => shape.kind === "path")).toHaveLength(12); // an outer and an inner one each
  expect(kilim.shapes.length).toBeGreaterThan(10);
});

it("repeats without a seam: what is cut at the left edge goes on at the right", () => {
  const crossing = field.filter(
    (shape) => shape.kind === "path" && points(shape.d).some((x, i) => i % 2 === 0 && x < -0.5),
  );
  expect(crossing.length).toBeGreaterThan(0);
  const drawn = new Set(field.map((shape) => (shape.kind === "path" ? shape.d : "")));
  for (const shape of crossing) {
    if (shape.kind !== "path") continue;
    const moved = points(shape.d).map((n, i) => (i % 2 ? n : n + width));
    const twin = [...drawn].some((d) => {
      const other = points(d);
      return other.length === moved.length && other.every((n, i) => Math.abs(n - moved[i]) < 0.05);
    });
    expect(twin, shape.d.slice(0, 40)).toBe(true);
  }
});

it("keeps each piece within reach of its place in the unit", () => {
  for (const { x, y } of [...pieces.stars, ...pieces.flowers]) {
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x).toBeLessThanOrEqual(width);
    expect(y).toBeGreaterThan(0);
    expect(y).toBeLessThan(height);
  }
});

it("is the same on both sides of the ribbon, as if folded along it", () => {
  const ribbonTop = pieces.kilim.y;
  const ribbonEnd = ribbonTop + pieces.kilim.height;
  /** The middle of every shape that belongs to one side, measured from the ribbon outwards. */
  const middles = (belongs: (y: number) => boolean, out: (y: number) => number) =>
    pieces.ground
      .flatMap((shape) => {
        if (shape.kind !== "path" || shape.colour === "main") return [];
        const all = points(shape.d);
        const middle = (odd: number) => {
          const some = all.filter((_, i) => i % 2 === odd);
          return (Math.min(...some) + Math.max(...some)) / 2;
        };
        return belongs(middle(1)) ? [`${shape.colour} ${Math.round(middle(0))} ${Math.round(out(middle(1)))}`] : [];
      })
      .sort();
  const above = middles((y) => y <= ribbonTop + 0.5, (y) => ribbonTop - y);
  const below = middles((y) => y >= ribbonEnd - 0.5, (y) => y - ribbonEnd);
  expect(above.length).toBeGreaterThan(5);
  expect(above).toEqual(below);
  expect(above.filter((shape) => shape.startsWith("second")).every((shape) => Number(shape.split(" ")[2]) > 54)).toBe(true);
});
