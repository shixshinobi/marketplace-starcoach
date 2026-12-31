import type { ReactNode } from "react";
import { CraftEdge } from "@/components/CraftEdge/CraftEdge";
import { KILIM } from "@/motifs/crafts";
import styles from "./Rug.module.css";

/** Lays its content on a small kilim: a woven edge at both ends, and the fringe of the warp. */
export function Rug({ children }: { children: ReactNode }) {
  return (
    <div className={styles.rug}>
      <div className={styles.fringe} />
      <CraftEdge unit={KILIM} height={40} />
      <div className={styles.field}>{children}</div>
      <CraftEdge unit={KILIM} height={40} />
      <div className={styles.fringe} />
    </div>
  );
}
