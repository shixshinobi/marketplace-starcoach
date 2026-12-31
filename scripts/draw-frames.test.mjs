// @vitest-environment node
import { readFileSync } from "node:fs";
import sharp from "sharp";
import { expect, it } from "vitest";
import { drawFrames, readColours } from "./draw-frames.mjs";

const TOKENS = readFileSync("src/styles/tokens.css", "utf8");
const drawings = drawFrames(readColours(TOKENS));

/** The colours along one line of the drawing, in pixels of three numbers. */
async function lineOf(drawing, { left, top, width, height }) {
  const { data } = await sharp(Buffer.from(drawing))
    .extract({ left, top, width, height })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return Array.from({ length: data.length / 3 }, (_, i) => [...data.subarray(i * 3, i * 3 + 3)]);
}

it.each(Object.keys(drawings))("%s on the site wears the colours of tokens.css", (name) => {
  const saved = readFileSync(`public/frames/${name}`, "utf8").replaceAll("\r\n", "\n");
  expect(saved, "run `npm run frames`").toBe(drawings[name]);
});

it("takes a new colour from the tokens", () => {
  const colours = readColours(TOKENS.replace("--second: #bc293f", "--second: #123456"));
  const drawing = drawFrames(colours)["katibe.svg"];
  expect(drawing).toContain("#123456");
  expect(drawing).not.toContain("#bc293f");
});

it.each([["katibe.svg", 46], ["katibe-small.svg", 20]])(
  "the pieces of %s meet without a break",
  async (name, depth) => {
    const size = (await sharp(Buffer.from(drawings[name])).metadata()).width;
    const column = (left) => lineOf(drawings[name], { left, top: 0, width: 1, height: depth });
    // Where an edge starts and ends, and the corner just before it.
    const [before, first, last] = await Promise.all([column(depth - 1), column(depth), column(size - depth - 1)]);
    // Next to each other a round flower differs by a little; a missing one or a broken line by a lot.
    const apart = (a, b) =>
      a.flatMap((pixel, y) => pixel.map((part, i) => Math.abs(part - b[y][i]))).reduce((sum, each) => sum + each) /
      (a.length * 3);
    expect(apart(first, last)).toBeLessThan(6);
    expect(apart(before, first)).toBeLessThan(6);
  },
);
