import { Leaf } from "@/components/Leaf/Leaf";
import { Pattern } from "@/components/Pattern/Pattern";
import type { CategoryId } from "@/lib/categories";
import { GHALAMKAR, KHATAM, KILIM, TERMEH, TILES, type Unit } from "@/motifs/crafts";
import { PATTERN } from "@/motifs/pattern";
import styles from "./MakerEmblem.module.css";

/** What each kind of سازنده is known by. */
const CLOTH: Record<CategoryId, { unit: Unit; scale: number }> = {
  jewellery: { unit: PATTERN, scale: 0.74 },
  pottery: { unit: TILES, scale: 1 },
  textiles: { unit: KILIM, scale: 1.2 },
  "wood-leather": { unit: KHATAM, scale: 1.3 },
  decor: { unit: TERMEH, scale: 0.9 },
  food: { unit: GHALAMKAR, scale: 1 },
};

/** Stands where a picture of the سازنده would be: a leaf cut from the cloth of their craft. */
export function MakerEmblem({ craft }: { craft: CategoryId }) {
  return (
    <span className={styles.emblem} aria-hidden="true">
      <Leaf>
        <Pattern {...CLOTH[craft]} />
      </Leaf>
    </span>
  );
}
