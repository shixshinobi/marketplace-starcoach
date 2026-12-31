import { useId } from "react";
import type { Unit } from "@/motifs/crafts";
import { Shapes } from "@/motifs/Shapes";
import styles from "./Pattern.module.css";

/** Fills its parent with a pattern. `scale` is 1 for the size it was drawn in. Never put text on it. */
export function Pattern({ unit, scale = 1 }: { unit: Unit; scale?: number }) {
  const id = useId();
  return (
    <svg className={styles.pattern} aria-hidden="true" data-pattern>
      <defs>
        <pattern
          id={id}
          width={unit.width}
          height={unit.height}
          patternUnits="userSpaceOnUse"
          patternTransform={`scale(${scale})`}
        >
          <Shapes shapes={unit.shapes} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
