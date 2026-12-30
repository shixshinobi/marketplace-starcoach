import type { ReactNode } from "react";
import { Character, type Pose } from "@/components/Character/Character";
import { WovenTitle } from "@/components/WovenTitle/WovenTitle";
import styles from "./GuideMessage.module.css";

type GuideMessageProps = { title: string; text: string; pose: Pose; children?: ReactNode };

/** A whole page with one message: a guide, the title, a sentence and, if needed, the way on. */
export function GuideMessage({ title, text, pose, children }: GuideMessageProps) {
  return (
    <div className={styles.wrap}>
      <Character pose={pose} />
      <div className={styles.text}>
        <WovenTitle>{title}</WovenTitle>
        <p>{text}</p>
        {children}
      </div>
    </div>
  );
}
