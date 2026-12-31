import { BOTEH, type Colour, flower, round, type Shape, star, steppedDiamond } from "./geometry";

/* The bazaar's own pattern: a woven kilim ribbon runs through girih stars, and flowers of six botehs
   open from behind it on both sides. The girih follows Hankin's method on a tiling of 12-, 6- and 4-sided shapes. */

/** The side of every shape in the tiling. */
const SIDE = 24;
const WIDTH = SIDE * (1 / Math.tan(Math.PI / 12) + 1);
/** How far the girih reaches on each side of the ribbon: one row of stars and the open half-flowers. */
const GIRIH_HEIGHT = 54;
const KILIM_HEIGHT = 44;
const HEIGHT = GIRIH_HEIGHT * 2 + KILIM_HEIGHT;
const EDGE = 2.6;

type Point = readonly [x: number, y: number];

const around = ([x, y]: Point, distance: number, degrees: number): Point => {
  const angle = (degrees * Math.PI) / 180;
  return [x + distance * Math.cos(angle), y + distance * Math.sin(angle)];
};

/** The star that the lines of the tiling leave inside a shape with this many sides. */
function girihStar([cx, cy]: Point, sides: number, degrees: number, colour: Colour): Shape {
  const half = Math.PI / sides;
  const lean = Math.PI / 3;
  const outer = SIDE / 2 / Math.tan(half);
  const cut =
    (outer * Math.tan(half)) / (Math.cos(lean) + Math.sin(lean) * Math.tan(half));
  const inner = (outer - cut * Math.sin(lean)) / Math.cos(half);
  const d = star({ points: sides, outer, inner, cx, cy, turn: degrees + 90 });
  return { kind: "path", d, colour, edge: EDGE };
}

/** A boteh with its middle here, turned. Two full colours keep its shape clear when it is small. */
function turnedBoteh([cx, cy]: Point, degrees: number, colours: readonly Colour[]): Shape[] {
  const scale = 0.158;
  const angle = (degrees * Math.PI) / 180;
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  // The inner one sits a little lower, where the boteh is widest.
  const nested = [
    { size: 1, x: 0, y: 0 },
    { size: 0.5, x: 25, y: 46 },
  ];
  return nested.map(({ size, x, y }, i) => ({
    kind: "path",
    colour: colours[i],
    d: BOTEH.replace(/(-?\d+) (-?\d+)/g, (_, a, b) => {
      const px = (Number(a) * size + x - 50) * scale;
      const py = (Number(b) * size + y - 80) * scale;
      return `${round(cx + px * cos - py * sin)} ${round(cy + px * sin + py * cos)}`;
    }),
  }));
}

function botehFlower(at: Point): Shape[] {
  const botehs = [0, 1, 2, 3, 4, 5].flatMap((i) =>
    turnedBoteh(around(at, 19.5, i * 60 - 90), i * 60, [i % 2 ? "main" : "second", "accent"]),
  );
  return [...botehs, ...flower(...at, 9, "accent", "second", 6)];
}

const box = (y: number, height: number, colour: Colour): Shape => ({
  kind: "path",
  d: `M0 ${y}L${round(WIDTH)} ${y}L${round(WIDTH)} ${y + height}L0 ${y + height}Z`,
  colour,
});

function kilimRibbon(top: number): Shape[] {
  const medallions = [-1, 0, 1, 2, 3, 4].flatMap((i) => {
    const layers: [number, Colour][] =
      i % 2
        ? [[5, "accent"], [3, "main"], [1, "surface"]]
        : [[5, "surface"], [3, "main"], [1, "accent"]];
    return layers.map(([rows, colour]): Shape => ({
      kind: "path",
      d: steppedDiamond(rows, 3, (i + 0.5) * (WIDTH / 4), top + KILIM_HEIGHT / 2),
      colour,
    }));
  });
  return [
    box(top, KILIM_HEIGHT, "second"),
    ...medallions,
    box(top, 4, "accent"),
    box(top + KILIM_HEIGHT - 4, 4, "accent"),
  ];
}

/** The girih was cut through the hearts of its flowers and the ribbon was laid in between. */
const SIDES = [
  { heart: GIRIH_HEIGHT, out: -1 },
  { heart: GIRIH_HEIGHT + KILIM_HEIGHT, out: 1 },
];
/** Only what lies outwards of a heart; the rest would come out on the other side of the ribbon. */
const OUTWARDS = [0, 60, 120, 180];
const hearts = SIDES.flatMap(({ heart }) => [0, WIDTH].map((x): Point => [x, heart]));
const starsAt = SIDES.map(({ heart, out }): Point => [WIDTH / 2, heart + (out * WIDTH) / (2 * Math.sqrt(3))]);
const starShapes = (at: Point) => [girihStar(at, 6, 30, "second")];

/** What lies between the stars and flowers. */
const ground: Shape[] = [
  box(0, HEIGHT, "main"),
  ...SIDES.flatMap(({ heart, out }) =>
    [0, WIDTH].flatMap((x) => {
      const at: Point = [x, heart];
      return [
        ...OUTWARDS.map((turn) =>
          girihStar(around(at, WIDTH / 2, turn * out), 4, turn * out, "accent"),
        ),
        girihStar(around(at, WIDTH / Math.sqrt(3), 90 * out), 6, 90 * out, "second"),
        girihStar(at, 12, 0, "surface"),
      ];
    }),
  ),
];

/** One unit of the pattern; units stand side by side without a seam. */
export const PATTERN = {
  width: round(WIDTH),
  height: HEIGHT,
  shapes: [
    ...ground,
    ...starsAt.flatMap(starShapes),
    ...hearts.flatMap(botehFlower),
    ...kilimRibbon(GIRIH_HEIGHT),
  ] as Shape[],
  /** The parts that can leave their place and come back; each is drawn around 0, 0. */
  pieces: {
    ground,
    stars: starsAt.map(([x, y]) => ({ x, y, size: 46, shapes: starShapes([0, 0]) })),
    flowers: SIDES.map(({ heart }) => ({ x: 0, y: heart, size: 92, shapes: botehFlower([0, 0]) })),
    kilim: { y: GIRIH_HEIGHT, height: KILIM_HEIGHT, shapes: kilimRibbon(0) },
  },
};
