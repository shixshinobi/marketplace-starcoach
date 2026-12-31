/* The three motifs of the bazaar as plain shapes in a 100 by 100 frame.
   No browser and no React here: the same input always gives the same drawing. */

/** A palette name; it becomes `var(--name)` when drawn. */
export type Colour = "main" | "second" | "accent" | "surface";
/** From the outside in. */
export type MotifColours = readonly [outer: Colour, middle: Colour, centre: Colour];

export type Shape =
  /** `edge` is the width of a light outline, which keeps neighbours apart. */
  | { kind: "path"; d: string; colour: Colour; edge?: number; width?: undefined }
  | { kind: "line"; d: string; colour: Colour; width: number; dash?: number }
  | {
      kind: "ellipse";
      cx: number;
      cy: number;
      rx: number;
      ry: number;
      rotate: number;
      colour: Colour;
      width?: undefined;
    };

export const round = (n: number) => Math.round(n * 100) / 100 + 0;

type StarOptions = {
  points: number;
  outer: number;
  inner: number;
  cx?: number;
  cy?: number;
  /** In degrees, clockwise. */
  turn?: number;
};

/** A star with its first point at the top, unless it is turned. */
export function star({ points, outer, inner, cx = 50, cy = 50, turn = 0 }: StarOptions): string {
  const corners = Array.from({ length: points * 2 }, (_, i) => {
    const angle = (i * Math.PI) / points + ((turn - 90) * Math.PI) / 180;
    const reach = i % 2 ? inner : outer;
    return `${round(cx + reach * Math.cos(angle))} ${round(cy + reach * Math.sin(angle))}`;
  });
  return `M${corners.join("L")}Z`;
}

/** Two crossed squares, the classic eight-pointed tile. */
const khatamStar = (outer: number) => star({ points: 8, outer, inner: outer * 0.765 });

export function khatam([outer, middle, centre]: MotifColours): Shape[] {
  return [
    { kind: "path", d: khatamStar(47), colour: outer },
    { kind: "path", d: khatamStar(36), colour: middle },
    { kind: "path", d: star({ points: 8, outer: 26, inner: 12 }), colour: centre },
  ];
}

/** A diamond built from woven rows, `rows` above and below the middle. */
export function steppedDiamond(rows: number, unit: number, cx = 50, cy = 50): string {
  let d = "";
  for (let row = -rows; row < rows; row++) {
    const half = (rows - Math.abs(row + 0.5) + 0.5) * unit;
    const y = round(cy + row * unit);
    d += `M${round(cx - half)} ${y}L${round(cx + half)} ${y}L${round(cx + half)} ${round(y + unit)}L${round(cx - half)} ${round(y + unit)}Z`;
  }
  return d;
}

export function kilim([outer, middle, centre]: MotifColours): Shape[] {
  return [
    { kind: "path", d: steppedDiamond(5, 8), colour: outer },
    { kind: "path", d: steppedDiamond(3, 8), colour: middle },
    { kind: "path", d: steppedDiamond(1, 8), colour: centre },
  ];
}

/* The boteh outline, drawn by hand in its own 100 by 150 box. */
export const BOTEH =
  "M50 148C18 148 3 122 6 92C10 60 42 50 52 30C57 18 53 8 42 3C66 -3 84 14 80 40C77 58 95 72 95 102C95 130 80 148 50 148Z";
const STEM = "M52 128C50 104 60 84 64 52";
const LEAVES = [
  [58, 82, -50],
  [62, 70, 40],
  [55, 96, 45],
  [53, 104, -48],
] as const;

export type Point = readonly [x: number, y: number];

/** Moves every point of a path. The path has to give each point as two numbers with a space between them. */
export const mapPoints = (d: string, move: (x: number, y: number) => Point) =>
  d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => move(Number(x), Number(y)).map(round).join(" "));

/** One boteh inside another, from the outside in. `move` gets points of the 100 by 150 box, from its middle and its top. */
export const nestedBoteh = (
  layers: readonly { size: number; x: number; y: number }[],
  colours: readonly Colour[],
  move: (x: number, y: number) => Point,
): Shape[] =>
  colours.map((colour, i) => {
    const { size, x, y } = layers[i];
    return { kind: "path", colour, d: mapPoints(BOTEH, (px, py) => move(px * size + x - 50, py * size + y)) };
  });

export const box = (x: number, y: number, width: number, height: number, colour: Colour): Shape => ({
  kind: "path",
  d: `M${round(x)} ${round(y)}L${round(x + width)} ${round(y)}L${round(x + width)} ${round(y + height)}L${round(x)} ${round(y + height)}Z`,
  colour,
});

type Placement = { scale: number; x: number; y: number };

function place(d: string, { scale, x, y }: Placement): string {
  return mapPoints(d, (px, py) => [px * scale + x, py * scale + y]);
}

const inside = (outer: Placement, inner: Placement): Placement => ({
  scale: outer.scale * inner.scale,
  x: outer.x + inner.x * outer.scale,
  y: outer.y + inner.y * outer.scale,
});

export function flower(cx: number, cy: number, r: number, petal: Colour, heart: Colour, count = 8): Shape[] {
  const petals = Array.from({ length: count }, (_, i): Shape => {
    const angle = (i * 2 * Math.PI) / count;
    return {
      kind: "ellipse",
      cx: round(cx + r * 0.62 * Math.sin(angle)),
      cy: round(cy - r * 0.62 * Math.cos(angle)),
      rx: round(r * 0.24),
      ry: round(r * 0.38),
      rotate: (i * 360) / count,
      colour: petal,
    };
  });
  const size = round(r * 0.26);
  return [
    ...petals,
    { kind: "ellipse", cx: round(cx), cy: round(cy), rx: size, ry: size, rotate: 0, colour: heart },
  ];
}

export function boteh([outer, middle, centre]: MotifColours): Shape[] {
  const box: Placement = { scale: 0.58, x: 21, y: 5.6 };
  const at = (x: number, y: number) => [x * box.scale + box.x, y * box.scale + box.y] as const;
  const leaves = LEAVES.map(([x, y, rotate]): Shape => {
    const angle = (rotate * Math.PI) / 180;
    const [cx, cy] = at(x + 8 * Math.sin(angle), y - 8 * Math.cos(angle));
    return { kind: "ellipse", cx: round(cx), cy: round(cy), rx: 2.1, ry: 4.9, rotate, colour: centre };
  });
  return [
    { kind: "path", d: place(BOTEH, box), colour: outer },
    {
      kind: "line",
      d: place(BOTEH, inside(box, { scale: 0.9, x: 5.5, y: 9 })),
      colour: middle,
      width: 2.6,
      dash: 5,
    },
    { kind: "path", d: place(BOTEH, inside(box, { scale: 0.75, x: 13, y: 23 })), colour: middle },
    { kind: "line", d: place(STEM, box), colour: centre, width: 1.4 },
    ...leaves,
    ...flower(...at(51, 114), 12.2, outer, centre),
  ];
}

/** Two nested botehs, for places too small for the full one. */
function smallBoteh(scale: number, outer: Colour, inner: Colour): Shape[] {
  const box: Placement = { scale, x: 50 - 50 * scale, y: 50 - 78 * scale };
  return [
    { kind: "path", d: place(BOTEH, box), colour: outer },
    { kind: "path", d: place(BOTEH, inside(box, { scale: 0.62, x: 20, y: 36 })), colour: inner },
  ];
}

/** The bazaar's mark: a star that holds a kilim diamond that holds a boteh. */
export function brandMark(): Shape[] {
  return [
    { kind: "path", d: khatamStar(49), colour: "main" },
    { kind: "path", d: khatamStar(41), colour: "surface" },
    { kind: "path", d: khatamStar(38), colour: "main" },
    { kind: "path", d: steppedDiamond(6, 5), colour: "accent" },
    { kind: "path", d: steppedDiamond(5, 5), colour: "second" },
    ...smallBoteh(0.24, "surface", "second"),
  ];
}

/** The repeating strip of the divider, one motif after another. */
export const STRIP: Shape[][] = [
  kilim(["accent", "second", "surface"]),
  [
    { kind: "path", d: khatamStar(47), colour: "surface" },
    { kind: "path", d: star({ points: 8, outer: 27, inner: 14 }), colour: "second" },
  ],
  smallBoteh(0.6, "accent", "surface"),
];
