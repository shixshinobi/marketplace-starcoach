/* Draws the margin around the photos, after the plaques (کتیبه) of calligraphy albums, as pictures
   for `border-image`. Run with `npm run frames` after changing a colour in tokens.css. */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const TOKENS = "src/styles/tokens.css";
const TO = "public/frames";

const round = (n) => Number(n.toFixed(2));
const rect = (x, y, width, height, fill) =>
  `<rect x="${round(x)}" y="${round(y)}" width="${round(width)}" height="${round(height)}" fill="${fill}"/>`;
const path = (d, fill, more = "") => `<path d="${d}" fill="${fill}"${more}/>`;
const vine = (d, colour) => `<path d="${d}" fill="none" stroke="${colour}"/>`;
const dot = (x, y, r, fill) => `<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}" fill="${fill}"/>`;
const polygon = (points) => `M${points.map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}Z`;
const diamond = (x, y, half, tall = half) =>
  polygon([[x, y - tall], [x + half, y], [x, y + tall], [x - half, y]]);
const use = (id, { x, y, size = 1, turn = 0 }) =>
  `<use href="#${id}" transform="translate(${round(x)} ${round(y)}) rotate(${turn}) scale(${size})"/>`;
/** Turned over its diagonal: what lies along the top then lies along the left. */
const alongLeft = (drawing) => `<g transform="matrix(0 1 1 0 0 0)">${drawing}</g>`;

/** The same lines along the top and the left. The left ones lie whole under the others, so that no light shines through the join. */
const mitre = (side) => `${alongLeft(side)}<g clip-path="url(#half)">${side}</g>`;

/** An eight-pointed star with a flat top. */
const star = (centre, outer, inner) =>
  polygon(
    Array.from({ length: 16 }, (_, i) => {
      const angle = ((i + 1) * Math.PI) / 8;
      const reach = i % 2 ? inner : outer;
      return [centre + reach * Math.sin(angle), centre - reach * Math.cos(angle)];
    }),
  );

/** The colours of the site, and a deep one between its main colour and its ink. */
export function readColours(css) {
  const read = (name) => css.match(new RegExp(`--${name}: (#[0-9a-f]{6});`))[1];
  const [main, ink] = [read("main"), read("ink")];
  const part = (colour, at) => Number.parseInt(colour.slice(at, at + 2), 16);
  const deep = [1, 3, 5].map((at) =>
    Math.round(part(main, at) * 0.57 + part(ink, at) * 0.43).toString(16).padStart(2, "0"),
  );
  return { main, ink, deep: `#${deep.join("")}`, second: read("second"), accent: read("accent"), surface: read("surface") };
}

/**
 * A square of four corners and four edges. `edge` is drawn along the top, `corner` at the top left;
 * both go a little past `depth`, where the browser cuts them apart.
 */
function square({ depth, length, defs, edge, corner }) {
  const size = depth * 2 + length;
  const around = (id) =>
    [0, 90, 180, 270].map((turn) => `<use href="#${id}" transform="rotate(${turn} ${size / 2} ${size / 2})"/>`).join("");
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><defs>`,
    `<clipPath id="top"><rect x="${depth}" width="${length}" height="${depth}"/></clipPath>`,
    `<clipPath id="half"><path d="M0 0L${depth + 2} ${depth + 2}V0Z"/></clipPath>`,
    defs,
    `<g id="edge" clip-path="url(#top)">${edge}</g><g id="corner">${corner}</g></defs>`,
    `${around("corner")}${around("edge")}</svg>\n`,
  ].join("");
}

const PETAL = "M0 0C-4 -3 -4.6 -8 -1.6 -9.6C-.8 -10 -.3 -9.4 0 -8.8C.3 -9.4 .8 -10 1.6 -9.6C4.6 -8 4 -3 0 0Z";
const VEIN = "M0 -1C-1.6 -2.6 -1.4 -5 0 -6.2C1.4 -5 1.6 -2.6 0 -1Z";
const LEAF = "M0 0C-3 -2.5 -3.4 -7.5 .6 -10.5C.2 -7.6 1.6 -6.6 3.2 -5.4C4 -3 2.4 -.8 0 0Z";
const BUD = "M0 0C-3.4 -1.6 -3.6 -5.6 0 -9C3.6 -5.6 3.4 -1.6 0 0Z";
const BUD_VEIN = "M0 -1C-1.4 -2.4 -1.4 -4.6 0 -6.4C1.4 -4.6 1.4 -2.4 0 -1Z";

function flower(id, petal, vein, heart, ink) {
  const around = (d, fill, more) =>
    Array.from({ length: 8 }, (_, i) => path(d, fill, `${more} transform="rotate(${i * 45})"`)).join("");
  return `<g id="${id}">${around(PETAL, petal, ` stroke="${ink}" stroke-width=".5"`)}${around(VEIN, vein, "")}${dot(0, 0, 1.9, heart)}${dot(0, 0, 0.8, ink)}</g>`;
}

/** A long plaque with lobed ends around a middle, `half` as long as it is, from the middle to a tip. */
function plaque(x, y, half, scale) {
  const straight = half - 13 * scale;
  // One quarter, from the end of the straight side to the tip; the others are its mirror images.
  const quarter = [[0, -9.2], [1, -5.8], [4, -5.6], [5, -5.6], [5.4, -2.6], [10.4, -2.4], [13, 0]];
  const at = ([dx, dy], right, down) =>
    `${round(x + right * (straight + dx * scale))} ${round(y + down * dy * scale)}`;
  const curve = (points, right, down) => {
    const [, ...rest] = points.map((point) => at(point, right, down));
    return `C${rest.slice(0, 3).join(" ")}C${rest.slice(3).join(" ")}`;
  };
  const back = [...quarter].reverse();
  return [
    `M${at(quarter[0], -1, 1)}L${at(quarter[0], 1, 1)}`,
    curve(quarter, 1, 1),
    curve(back, 1, -1),
    `L${at(quarter[0], -1, -1)}`,
    curve(quarter, -1, -1),
    curve(back, -1, 1),
    "Z",
  ].join("");
}

function drawKatibe({ main, ink, deep, second, accent, surface }) {
  const [depth, length] = [46, 92];
  const [top, height] = [5.2, 22];
  const [middle, bottom] = [top + height / 2, top + height];
  const lines = (from, to) => {
    const line = (y, thick, colour) => rect(from, y, to - from, thick, colour);
    return [
      line(0, depth, surface),
      line(0, 1.2, ink),
      line(1.2, 2.8, accent),
      line(4, height + 2.4, ink),
      line(top, height, second),
      line(bottom + 1.2, 2.8, accent),
      line(bottom + 4, 1, ink),
      line(depth - 3.4, 1.8, accent),
      line(depth - 1, 1, main),
    ].join("");
  };
  const clover = (x) =>
    [[5, 0], [-5, 0], [0, 5], [0, -5]].map(([dx, dy]) => dot(x + dx, middle + dy, 3.6, accent)).join("") +
    use("small-flower", { x, y: middle, size: 0.5 });

  const centre = depth + length / 2;
  /** A vine from the middle of the plaque to one of its tips. */
  const branch = (side) => {
    const x = (dx) => round(centre + side * dx);
    const y = (dy) => round(middle + dy);
    return [
      vine(`M${x(0)} ${y(0)}C${x(5)} ${y(-7)} ${x(11)} ${y(-6)} ${x(13)} ${y(0)}C${x(15)} ${y(6)} ${x(21)} ${y(5)} ${x(24)} ${y(0)}`, accent),
      use("leaf", { x: x(8), y: y(-4.6), size: 0.5, turn: side * 150 }),
      use("leaf", { x: x(16.5), y: y(3.6), size: 0.5, turn: side * 20 }),
      dot(x(8.4), y(2.4), 0.9, surface),
      dot(x(18.6), y(-2.6), 0.9, surface),
      use("bud", { x: x(25.4), y: middle, size: 0.55, turn: side * 90 }),
    ].join("");
  };
  const glints = [depth + 13, depth + length - 13].flatMap((x) =>
    [top + 3.4, bottom - 3.4].map((y) => path(diamond(x, y, 1.8), surface)),
  );

  const side = `${lines(0, depth + 2)}${clover(depth)}`;
  return square({
    depth,
    length,
    defs: [
      flower("flower", surface, second, accent, ink),
      flower("small-flower", surface, main, accent, ink),
      `<g id="leaf">${path(LEAF, accent)}</g>`,
      `<g id="bud">${path(BUD, second)}${path(BUD_VEIN, surface)}</g>`,
    ].join(""),
    edge: [
      lines(depth - 2, depth + length + 2),
      path(plaque(centre, middle, 35, 1), accent),
      path(plaque(centre, middle, 33.2, 0.86), deep),
      branch(1),
      branch(-1),
      use("flower", { x: centre, y: middle, size: 0.72 }),
      clover(depth),
      clover(depth + length),
      ...glints,
    ].join(""),
    corner: [
      mitre(side),
      path(star(middle, 10.6, 8.1), accent),
      path(star(middle, 9.3, 7.1), main),
      use("flower", { x: middle, y: middle, size: 0.72 }),
    ].join(""),
  });
}

/** For pictures of about 60 to 130 pixels. */
function drawSmallKatibe({ main, ink, second, accent, surface }) {
  const [depth, length, step] = [20, 48, 12];
  const [top, height] = [3.6, 9];
  const middle = top + height / 2;
  const lines = (from, to) => {
    const line = (y, thick, colour) => rect(from, y, to - from, thick, colour);
    return [
      line(0, depth, surface),
      line(0, 1, ink),
      line(1, 2, accent),
      line(3, height + 1.2, ink),
      line(top, height, second),
      line(top + height + 0.6, 2, accent),
      line(depth - 1.2, 1.2, accent),
    ].join("");
  };
  const clover = (x, petal, heart) =>
    [[2.1, 0], [-2.1, 0], [0, 2.1], [0, -2.1]].map(([dx, dy]) => dot(x + dx, middle + dy, 1.84, petal)).join("") +
    dot(x, middle, 1.26, heart);
  const flowers = Array.from({ length: length / step + 1 }, (_, i) => {
    const x = depth + i * step;
    return i % 2 ? clover(x, surface, second) : clover(x, accent, main);
  });
  const between = Array.from({ length: length / step }, (_, i) =>
    path(diamond(depth + (i + 0.5) * step, middle, 1.7, 2.6), accent),
  );
  const side = `${lines(0, depth + 2)}${clover(depth, accent, main)}`;
  return square({
    depth,
    length,
    defs: "",
    edge: [lines(depth - 2, depth + length + 2), ...flowers, ...between].join(""),
    corner: [
      mitre(side),
      rect(top - 0.6, top - 0.6, height + 1.2, height + 1.2, ink),
      rect(top, top, height, height, main),
      path(star(middle, 4.3, 3.2), accent),
      path(star(middle, 2.7, 1.8), surface),
      dot(middle, middle, 1, second),
    ].join(""),
  });
}

export const drawFrames = (colours) => ({
  "katibe.svg": drawKatibe(colours),
  "katibe-small.svg": drawSmallKatibe(colours),
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(TO, { recursive: true });
  const drawings = drawFrames(readColours(readFileSync(TOKENS, "utf8")));
  for (const [name, drawing] of Object.entries(drawings)) {
    writeFileSync(`${TO}/${name}`, drawing);
    console.log(name, drawing.length);
  }
}
