import type { ReactNode } from "react";
import styles from "./Frame.module.css";

/** The painted margin of a page in a مرقع, with plaques and flowers. What is inside is never cut. */
export function Frame({ children }: { children: ReactNode }) {
  return (
    <span data-frame className={styles.frame}>
      <span className={styles.margin}>
        <span className={styles.painting}>{children}</span>
      </span>
    </span>
  );
}
