import type { ReactNode } from "react";
import { FramedPhoto } from "@/components/FramedPhoto/FramedPhoto";
import type { Answers } from "@/lib/itemForm";
import styles from "./ItemThumb.module.css";

/** As much of a ساخته as is known so far: its photo, its name, and what else is given. */
export function ItemThumb({ answers: { photo, name }, children }: { answers: Answers; children?: ReactNode }) {
  return (
    <div className={styles.thumb}>
      <span className={styles.photo}>
        <FramedPhoto src={photo} sizes="64px" />
      </span>
      <div className={styles.text}>
        {name && <strong>{name}</strong>}
        {children}
      </div>
    </div>
  );
}
