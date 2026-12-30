// @vitest-environment node
import { statSync } from "node:fs";
import sharp from "sharp";
import { describe, expect, it } from "vitest";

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
