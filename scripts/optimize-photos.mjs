/* Cuts the sample photos to the ratio of the frame and makes them small, in two sizes.
   Put the full-size files, named by photo id, in `photos-original` (it is not in git; the sources
   are in `src/data/photoCredits.ts`), then run `npm run photos`. */
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const FROM = "photos-original";
const TO = "public/photos";
/** The ratio of the frame, as in `src/components/Jadval/Jadval.module.css`. */
const FRAME_RATIO = 1.12;
const SIZES = [
  { width: 480, limit: 60 * 1024 },
  { width: 800, limit: 200 * 1024 },
];

/* Where the ساخته is in the photo, as fractions, and how closely to cut around it.
   A photo that is not here is cut around its middle. */
const CUTS = {
  "filigree-pendant": { x: 0.55, y: 0.54, zoom: 1.45 },
  medallion: { x: 0.53, y: 0.5, zoom: 1.5 },
  "walnut-spoon": { x: 0.62, y: 0.5, zoom: 1.2 },
  "wood-bowl": { x: 0.56 },
  "blue-mug": { x: 0.45 },
  "khatam-sugar-bowl": { x: 0.58, y: 0.55 },
};
/** Too wide to cut: these stand whole on their own background. */
const WHOLE = new Set(["turquoise-dish", "sample-bowl"]);

const between = (low, value, high) => Math.min(Math.max(value, low), high);

async function cut(id, path) {
  const photo = sharp(await sharp(path).rotate().toBuffer());
  const { width, height } = await photo.metadata();
  if (WHOLE.has(id)) {
    const room = Math.round((width * FRAME_RATIO - height) / 2);
    const more = { top: room, bottom: room, extendWith: "copy" };
    // The copied edge would run on as stripes.
    const ground = await photo.clone().extend(more).toBuffer();
    const smooth = await sharp(ground).blur(40).toBuffer();
    const whole = [{ input: await photo.toBuffer(), left: 0, top: room }];
    return sharp(await sharp(smooth).composite(whole).toBuffer());
  }
  const { x = 0.5, y = 0.5, zoom = 1 } = CUTS[id] ?? {};
  const cutWidth = Math.floor(Math.min(width, height / FRAME_RATIO) / zoom);
  const cutHeight = Math.floor(cutWidth * FRAME_RATIO);
  const left = Math.round(between(0, width * x - cutWidth / 2, width - cutWidth));
  const top = Math.round(between(0, height * y - cutHeight / 2, height - cutHeight));
  return photo.extract({ left, top, width: cutWidth, height: cutHeight });
}

/** The best quality that stays under the limit. */
async function save(picture, file, limit) {
  for (let quality = 82; quality >= 22; quality -= 10) {
    const data = await picture.clone().webp({ quality, effort: 4 }).toBuffer();
    if (data.length < limit) return writeFileSync(file, data);
  }
  throw new Error(`${file} cannot be made small enough`);
}

async function optimize(file) {
  const id = file.replace(/\.\w+$/, "");
  const picture = sharp(await (await cut(id, `${FROM}/${file}`)).toBuffer());
  for (const { width, limit } of SIZES) {
    const size = { width, height: Math.round(width * FRAME_RATIO), fit: "fill" };
    await save(picture.clone().resize(size), `${TO}/${id}-${width}.webp`, limit);
  }
}

mkdirSync(TO, { recursive: true });
await Promise.all(readdirSync(FROM).map(optimize));
