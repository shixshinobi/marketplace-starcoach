import type { ReactNode } from "react";
import styles from "./Leaf.module.css";

/** The leaf frame. It fills its parent; `--leaf-ground` changes the colour behind the picture. */
export function Leaf({ children }: { children: ReactNode }) {
  return (
    <span data-leaf className={styles.leaf}>
      {children}
    </span>
  );
}
