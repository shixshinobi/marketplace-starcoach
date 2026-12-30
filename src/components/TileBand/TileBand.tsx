import type { SectionId } from "@/lib/sections";
import { Shapes } from "@/motifs/Shapes";
import styles from "./TileBand.module.css";
import { ARRANGEMENTS, TILES } from "./tiles";

export function TileBand({ section }: { section: SectionId }) {
  const arrangement = ARRANGEMENTS[section];
  return (
    <div className={styles.band} aria-hidden="true">
      {TILES.map(({ ground, shapes }, id) => (
        <div
          key={id}
          data-tile={id}
          className={styles.tile}
          style={{ order: arrangement.indexOf(id), backgroundColor: `var(--${ground})` }}
        >
          <svg viewBox="0 0 100 100">
            <Shapes shapes={shapes} />
          </svg>
        </div>
      ))}
    </div>
  );
}
