import { Jadval } from "@/components/Jadval/Jadval";
import { Pattern } from "@/components/Pattern/Pattern";
import type { Craft } from "@/lib/maker";
import { GHALAMKAR, KHATAM, KILIM, TERMEH, TILES, type Unit } from "@/motifs/crafts";
import { PATTERN } from "@/motifs/pattern";
import styles from "./MakerEmblem.module.css";

const CLOTH: Record<Craft, { unit: Unit; scale: number }> = {
  girih: { unit: PATTERN, scale: 0.74 },
  tiles: { unit: TILES, scale: 1 },
  kilim: { unit: KILIM, scale: 1.2 },
  khatam: { unit: KHATAM, scale: 1.3 },
  termeh: { unit: TERMEH, scale: 0.9 },
  ghalamkar: { unit: GHALAMKAR, scale: 1 },
};

/** Stands where a picture of the سازنده would be: a framed piece of the cloth of their craft. */
export function MakerEmblem({ craft }: { craft: Craft }) {
  return (
    <span className={styles.emblem} data-craft={craft} aria-hidden="true">
      <Jadval>
        <Pattern {...CLOTH[craft]} />
      </Jadval>
    </span>
  );
}
