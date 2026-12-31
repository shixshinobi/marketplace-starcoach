import { BOTEH, boteh, type Colour, flower, khatam, round, type Shape, star, steppedDiamond } from "./geometry";

/* The edges and fields of the bazaar's crafts. Each is one unit that repeats without a seam, drawn
   so that a part of the site can wear the cloth, wood or clay it is about. */

export type Unit = { width: number; height: number; shapes: Shape[] };

const box = (x: number, y: number, width: number, height: number, colour: Colour): Shape => ({
  kind: "path",
  d: `M${round(x)} ${round(y)}L${round(x + width)} ${round(y)}L${round(x + width)} ${round(y + height)}L${round(x)} ${round(y + height)}Z`,
  colour,
});

const polygon = (points: readonly (readonly [number, number])[], colour: Colour): Shape => ({
  kind: "path",
  d: `M${points.map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}Z`,
  colour,
});

/** A boteh of this height with its middle here; it may lean the other way. */
function botehAt(cx: number, cy: number, height: number, colours: readonly Colour[], leansBack = false): Shape[] {
  const scale = height / 150;
  const layers = [
    { size: 1, x: 0, y: 0 },
    { size: 0.72, x: 14, y: 26 },
    { size: 0.4, x: 30, y: 56 },
  ];
  return colours.map((colour, i) => {
    const { size, x, y } = layers[i];
    return {
      kind: "path",
      colour,
      d: BOTEH.replace(/(-?\d+) (-?\d+)/g, (_, a, b) => {
        const px = (Number(a) * size + x - 50) * scale * (leansBack ? -1 : 1);
        return `${round(cx + px)} ${round(cy + (Number(b) * size + y - 75) * scale)}`;
      }),
    };
  });
}

/** خاتم: six-pointed stars set in wood, between two brass lines. */
export const KHATAM: Unit = (() => {
  const [width, height] = [26, 30];
  const triangle = (x: number, up: boolean) =>
    polygon(up ? [[x - 7, 22.5], [x + 7, 22.5], [x, 10]] : [[x - 7, 7.5], [x + 7, 7.5], [x, 20]], "surface");
  return {
    width,
    height,
    shapes: [
      box(0, 0, width, height, "main"),
      ...[0, width].flatMap((x) => [triangle(x, true), triangle(x, false)]),
      { kind: "path", d: star({ points: 6, outer: 9, inner: 5.2, cx: 13, cy: 15 }), colour: "accent" },
      { kind: "path", d: star({ points: 6, outer: 4.4, inner: 2.5, cx: 13, cy: 15 }), colour: "second" },
      ...[0, width].map((x): Shape => ({ kind: "path", d: star({ points: 6, outer: 3.4, inner: 2, cx: x, cy: 15 }), colour: "accent" })),
      box(0, 0, width, 2.4, "accent"),
      box(0, height - 2.4, width, 2.4, "accent"),
    ],
  };
})();

/** گلیم: large woven diamonds with teeth between them. */
export const KILIM: Unit = (() => {
  const [width, height, thread] = [72, 48, 3];
  const diamond = (cx: number, rows: number, colour: Colour): Shape => ({
    kind: "path",
    d: steppedDiamond(rows, thread, cx, height / 2),
    colour,
  });
  const teeth = Array.from({ length: 6 }, (_, i) => box(i * 12, i % 2 ? 0 : height - 6, 12, 6, "accent"));
  const more = Array.from({ length: 6 }, (_, i) => box(i * 12, i % 2 ? height - 6 : 0, 12, 6, "surface"));
  return {
    width,
    height,
    shapes: [
      box(0, 0, width, height, "second"),
      ...[0, width].flatMap((x) => [diamond(x, 5, "accent"), diamond(x, 3, "second"), diamond(x, 1, "surface")]),
      diamond(36, 6, "surface"),
      diamond(36, 5, "main"),
      diamond(36, 3, "accent"),
      diamond(36, 1, "second"),
      ...teeth,
      ...more,
    ],
  };
})();

/** ترمه: botehs in half-drop rows with small flowers between them. */
export const TERMEH: Unit = (() => {
  const [width, height] = [84, 108];
  const shapes: Shape[] = [box(0, 0, width, height, "second")];
  for (const y of [0, height]) {
    for (const x of [0, width]) shapes.push(...botehAt(x, y, 46, ["accent", "main", "surface"], true));
    shapes.push(...flower(42, y, 8, "surface", "accent"));
  }
  shapes.push(...botehAt(42, 54, 46, ["surface", "main", "accent"]));
  for (const x of [0, width]) shapes.push(...flower(x, 54, 8, "surface", "accent"));
  return { width, height, shapes };
})();

/** قلمکار: a printed hem of botehs that bow to each other, under a double line. */
export const GHALAMKAR: Unit = (() => {
  const [width, height] = [64, 44];
  return {
    width,
    height,
    shapes: [
      box(0, 0, width, height, "surface"),
      ...botehAt(16, 24, 30, ["second", "surface", "main"]),
      ...botehAt(48, 24, 30, ["main", "surface", "second"], true),
      ...flower(32, 24, 6, "accent", "second", 6),
      ...[0, width].flatMap((x) => flower(x, 24, 6, "accent", "main", 6)),
      box(0, 0, width, 2, "main"),
      box(0, 4, width, 1.2, "second"),
      box(0, height - 2, width, 2, "main"),
    ],
  };
})();

/** کاشی: glazed tiles side by side, each with one motif. */
export const TILES: Unit = (() => {
  const size = 56;
  const put = (shapes: Shape[], i: number) => shapes.map((shape) => shift(shape, i * size + 3, 3, 0.5));
  const row: [Colour, Shape[]][] = [
    ["main", khatam(["surface", "second", "accent"])],
    ["accent", boteh(["main", "surface", "accent"])],
    ["surface", khatam(["main", "accent", "second"])],
    ["second", boteh(["surface", "main", "accent"])],
  ];
  return {
    width: size * row.length,
    height: size,
    shapes: [
      ...row.map(([ground], i) => box(i * size, 0, size, size, ground)),
      ...row.flatMap(([, motif], i) => put(motif, i)),
      ...[0, 1, 2, 3, 4].map((i) => box(i * size - 0.75, 0, 1.5, size, "surface")),
    ],
  };
})();

/** Moves and shrinks a shape. */
function shift(shape: Shape, x: number, y: number, scale: number): Shape {
  if (shape.kind === "ellipse") {
    return {
      ...shape,
      cx: round(shape.cx * scale + x),
      cy: round(shape.cy * scale + y),
      rx: round(shape.rx * scale),
      ry: round(shape.ry * scale),
    };
  }
  let isX = false;
  const d = shape.d.replace(/-?\d+(\.\d+)?/g, (n) => {
    isX = !isX;
    return String(round(Number(n) * scale + (isX ? x : y)));
  });
  if (shape.kind === "line") {
    return { ...shape, d, width: shape.width * scale, dash: shape.dash && shape.dash * scale };
  }
  return { ...shape, d };
}

/** شمسه: the sun of a book's first page, in a frame of 200 by 200. */
export const SHAMSEH: Shape[] = (() => {
  const c = 100;
  const sun = (points: number, outer: number, inner: number, colour: Colour, turn = 0): Shape => ({
    kind: "path",
    d: star({ points, outer, inner, cx: c, cy: c, turn }),
    colour,
  });
  const ring = (count: number, reach: number, draw: (x: number, y: number, i: number) => Shape[]) =>
    Array.from({ length: count }, (_, i) => {
      const angle = (i * 2 * Math.PI) / count - Math.PI / 2;
      return draw(c + reach * Math.cos(angle), c + reach * Math.sin(angle), i);
    }).flat();
  return [
    ...ring(16, 95, (x, y) => [{ kind: "ellipse", cx: round(x), cy: round(y), rx: 2.2, ry: 2.2, rotate: 0, colour: "accent" }]),
    sun(16, 90, 78, "main"),
    sun(16, 83, 72, "surface"),
    sun(16, 80, 69, "main"),
    ...ring(16, 66, (x, y, i) => flower(x, y, 7.5, i % 2 ? "accent" : "surface", "second", 6)),
    sun(16, 58, 48, "accent"),
    sun(16, 54, 44, "second"),
    ...ring(8, 38, (x, y, i) => flower(x, y, 6, i % 2 ? "surface" : "accent", "main", 6)),
    sun(8, 32, 24.5, "surface"),
    sun(8, 28, 21.4, "main"),
    sun(8, 19, 9, "accent"),
    { kind: "ellipse", cx: c, cy: c, rx: 4, ry: 4, rotate: 0, colour: "second" },
  ];
})();
