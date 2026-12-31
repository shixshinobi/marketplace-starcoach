import type { ReactNode } from "react";
import { Character } from "@/components/Character/Character";
import styles from "./EmptyChest.module.css";

/** Says that there is nothing here: Mahrokh by the empty chest, a sentence and the way on. */
export function EmptyChest({ text, children }: { text: string; children: ReactNode }) {
  return (
    <div className={styles.empty}>
      <Character pose="mahrokh-chest" />
      <p>{text}</p>
      {children}
    </div>
  );
}
