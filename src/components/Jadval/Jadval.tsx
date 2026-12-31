import type { ReactNode } from "react";
import styles from "./Jadval.module.css";

/** The gold and red lines that scribes ruled around a painting in a book. What is inside is never cut. */
export function Jadval({ children }: { children: ReactNode }) {
  return (
    <span data-frame className={styles.frame}>
      <span className={styles.margin}>
        <span className={styles.painting}>{children}</span>
      </span>
    </span>
  );
}
