// @vitest-environment node
import { readdirSync, statSync } from "node:fs";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { PHOTO_CREDITS } from "../src/data/photoCredits";

const KB = 1024;
const ids = Object.keys(PHOTO_CREDITS);

describe.each(ids)("%s", (id) => {
  it.each([
    [480, 60],
    [800, 200],
  ])("has a light picture %i pixels wide in the ratio of the frame", async (width, limit) => {
    const path = `public/photos/${id}-${width}.webp`;
    expect(statSync(path).size).toBeLessThan(limit * KB);
    const size = await sharp(path).metadata();
    expect(size.width).toBe(width);
    expect(size.height / size.width).toBeCloseTo(1.12, 2);
  });
});

it("has no picture without a credit", () => {
  const files = readdirSync("public/photos").map((file) => file.replace(/-(480|800)\.webp$/, ""));
  expect([...new Set(files)].sort()).toEqual([...ids].sort());
});

it("only uses photos that may be cut and shared, and says where each comes from", () => {
  for (const { author, licence, source } of Object.values(PHOTO_CREDITS)) {
    expect(author).not.toBe("");
    expect(licence).toMatch(/^(CC0|Public domain|CC BY(-SA)? \d\.\d)$/);
    expect(source).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
  }
});
