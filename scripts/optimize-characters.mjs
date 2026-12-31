/* Turns the large character originals into small WebP files, and writes down their sizes.
   Run with `npm run characters` after changing an original. */
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const FROM = "docs/design/characters";
const TO = "public/characters";
const SIZES = "src/components/Character/sizes.json";

/* `head` is where the bust starts and is centred, as a fraction of the original.
   ماهرخ with the chest has no bust: the empty chest is the message. */
const CHARACTERS = [
  { name: "karim-hello", original: "karim-hello-v3.png", head: { x: 0.504, y: 0.035 } },
  { name: "karim-joy", original: "karim-joy.png", head: { x: 0.473, y: 0.085 } },
  { name: "golab-ask", original: "golab-ask.png", head: { x: 0.522, y: 0.04 } },
  { name: "mahrokh-hello", original: "mahrokh-hello.png", head: { x: 0.508, y: 0.04 } },
  { name: "mahrokh-chest", original: "mahrokh-chest.png" },
];

const BUST_HEIGHT = 0.36;
/** The ratio of the frame, as in `src/components/Jadval/Jadval.module.css`. */
const FRAME_RATIO = 1.12;

/** Clears nearly invisible pixels and the grey the originals hide under clear ones. */
async function clean(original) {
  const { data, info } = await sharp(original)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 24) data.fill(0, i, i + 4);
  }
  return { data, info };
}

/** The whole figure without empty margins and, given a `head`, the bust in the ratio of the frame. */
export async function makePictures(original, head) {
  const { data, info } = await clean(original);
  const image = () => sharp(data, { raw: info });
  const finish = (picture) =>
    picture
      .webp({ quality: 82, alphaQuality: 90, effort: 6 })
      .toBuffer({ resolveWithObject: true });

  const trimmed = await image().trim({ threshold: 1 }).png().toBuffer();
  const full = await finish(sharp(trimmed).resize({ height: 840, width: 840, fit: "inside" }));
  if (!head) return { full };

  const height = Math.round(info.height * BUST_HEIGHT);
  const width = Math.round(height / FRAME_RATIO);
  const left = Math.round(info.width * head.x - width / 2);
  const top = Math.round(info.height * head.y);
  return { full, bust: await finish(image().extract({ left, top, width, height })) };
}

async function run() {
  mkdirSync(TO, { recursive: true });
  const sizes = {};
  for (const { name, original, head } of CHARACTERS) {
    sizes[name] = {};
    for (const [part, { data, info }] of Object.entries(
      await makePictures(`${FROM}/${original}`, head),
    )) {
      writeFileSync(`${TO}/${name}${part === "bust" ? "-bust" : ""}.webp`, data);
      sizes[name][part] = { width: info.width, height: info.height };
    }
  }
  writeFileSync(SIZES, `${JSON.stringify(sizes, null, 2)}\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await run();
