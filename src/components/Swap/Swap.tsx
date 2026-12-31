import type { ReactNode } from "react";
import styles from "./Swap.module.css";

type SwapProps = { isSecond: boolean; first: ReactNode; second: ReactNode };

/**
 * Two faces of one thing, such as a label before and after a press. Both keep the place of the
 * larger, so nothing around them jumps, and one goes over into the other.
 */
export function Swap({ isSecond, first, second }: SwapProps) {
  return (
    <span className={styles.swap}>
      <span className={styles.face} data-shown={!isSecond} aria-hidden={isSecond || undefined}>
        {first}
      </span>
      <span className={styles.face} data-shown={isSecond} aria-hidden={!isSecond || undefined}>
        {second}
      </span>
    </span>
  );
}
