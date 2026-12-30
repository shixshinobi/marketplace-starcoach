import type { SectionId } from "@/lib/sections";
import { boteh, type Colour, khatam, kilim, type MotifColours, type Shape } from "@/motifs/geometry";

type Tile = { ground: Colour; shapes: Shape[] };

const tile = (
  motif: (colours: MotifColours) => Shape[],
  ground: Colour,
  ...colours: MotifColours
): Tile => ({ ground, shapes: motif(colours) });

/** The same 14 tiles are used everywhere; only their places change. */
export const TILES: Tile[] = [
  tile(khatam, "main", "surface", "second", "accent"),
  tile(kilim, "accent", "second", "surface", "main"),
  tile(boteh, "second", "surface", "main", "accent"),
  tile(khatam, "surface", "main", "accent", "second"),
  tile(kilim, "main", "accent", "surface", "second"),
  tile(boteh, "accent", "main", "surface", "accent"),
  tile(khatam, "second", "surface", "main", "accent"),
  tile(boteh, "main", "surface", "second", "accent"),
  tile(khatam, "accent", "main", "surface", "second"),
  tile(kilim, "second", "surface", "main", "accent"),
  tile(boteh, "surface", "second", "accent", "surface"),
  tile(kilim, "surface", "main", "accent", "second"),
  tile(khatam, "main", "accent", "second", "surface"),
  tile(boteh, "second", "accent", "main", "surface"),
];

/** Which tile stands in each place, row by row. */
export const ARRANGEMENTS: Record<SectionId, number[]> = {
  bazaar: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
  messages: [8, 4, 10, 0, 7, 13, 1, 3, 11, 5, 12, 2, 9, 6],
  hojreh: [5, 12, 3, 9, 2, 6, 11, 13, 0, 10, 4, 8, 1, 7],
};
