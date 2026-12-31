// @vitest-environment node
import { statSync } from "node:fs";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { makePictures } from "./optimize-characters.mjs";

const FILES = [
  "karim-hello",
  "karim-hello-bust",
  "karim-joy",
  "karim-joy-bust",
  "golab-ask",
  "golab-ask-bust",
  "mahrokh-hello",
  "mahrokh-hello-bust",
  "mahrokh-chest",
];

/** Below this, out of 255, a pixel cannot be seen. */
const VISIBLE = 6;

describe("makePictures", () => {
  /** A figure of 400 by 800 in a 1000 by 1000 original, with a nearly invisible speck beside it. */
  async function drawOriginal() {
    const size = 1000;
    const pixels = Buffer.alloc(size * size * 4);
    const paint = (left, top, width, height, colour) => {
      for (let y = top; y < top + height; y++) {
        for (let x = left; x < left + width; x++) pixels.set(colour, (y * size + x) * 4);
      }
    };
    paint(0, 0, size, size, [128, 128, 128, 0]);
    paint(40, 40, 60, 60, [128, 128, 128, 20]);
    paint(300, 100, 400, 800, [200, 40, 60, 255]);
    return sharp(pixels, { raw: { width: size, height: size, channels: 4 } }).png().toBuffer();
  }

  it("cuts the empty margins, ignoring specks nobody can see", async () => {
    const { full } = await makePictures(await drawOriginal());
    expect([full.info.width, full.info.height]).toEqual([420, 840]);
  });

  it("cuts a bust in the ratio of the frame, centred on the head, and clears around it", async () => {
    const { bust } = await makePictures(await drawOriginal(), { x: 0.5, y: 0.05 });
    expect(bust.info.height / bust.info.width).toBeCloseTo(1.12, 2);
    const { data, info } = await sharp(bust.data).raw().toBuffer({ resolveWithObject: true });
    const alpha = (x, y) => data[(y * info.width + x) * 4 + 3];
    expect(alpha(info.width >> 1, 10)).toBe(0); // above the head
    expect(alpha(info.width >> 1, info.height - 10)).toBe(255);
  });

  it("makes no bust for a figure without a head place", async () => {
    expect((await makePictures(await drawOriginal())).bust).toBeUndefined();
  });
});

describe.each(FILES)("%s", (name) => {
  const path = `public/characters/${name}.webp`;

  it("is smaller than 120 KB", () => {
    expect(statSync(path).size).toBeLessThan(120 * 1024);
  });

  it("has a clear background with no grey left behind", async () => {
    const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const alpha = (x, y) => data[(y * info.width + x) * 4 + 3] ?? 0;
    const nearFigure = (x, y) => {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) if (alpha(x + dx, y + dy) > 200) return true;
      }
      return false;
    };
    let clear = 0;
    let stray = 0;
    for (let y = 0; y < info.height; y++) {
      for (let x = 0; x < info.width; x++) {
        if (alpha(x, y) === 0) clear++;
        else if (alpha(x, y) >= VISIBLE && alpha(x, y) < 200 && !nearFigure(x, y)) stray++;
      }
    }
    expect(alpha(0, 0)).toBe(0);
    expect(clear / (info.width * info.height)).toBeGreaterThan(0.15);
    // Soft pixels belong on the figure's edge; anywhere else they are leftover grey.
    expect(stray).toBe(0);
  });
});
