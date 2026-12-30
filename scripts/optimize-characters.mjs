/* Turns the large character originals into small WebP files.
   Run with `npm run characters` after changing an original. */
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const FROM = "docs/design/characters";
const TO = "public/characters";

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
const LEAF_RATIO = 1.12;

/** Clears nearly invisible pixels and the grey the originals hide under clear ones. */
async function clean(path) {
  const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 24) data.fill(0, i, i + 4);
  }
  return { data, info };
}

mkdirSync(TO, { recursive: true });
for (const { name, original, head } of CHARACTERS) {
  const { data, info } = await clean(`${FROM}/${original}`);
  const image = () => sharp(data, { raw: info });
  const save = (picture, file) =>
    picture.webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(`${TO}/${file}.webp`);

  const trimmed = await image().trim({ threshold: 1 }).png().toBuffer();
  await save(sharp(trimmed).resize({ height: 840, width: 840, fit: "inside" }), name);

  if (head) {
    const height = Math.round(info.height * BUST_HEIGHT);
    const width = Math.round(height / LEAF_RATIO);
    const left = Math.round(info.width * head.x - width / 2);
    const top = Math.round(info.height * head.y);
    await save(image().extract({ left, top, width, height }), `${name}-bust`);
  }
}
