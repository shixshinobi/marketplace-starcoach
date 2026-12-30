import { Character, type Pose } from "@/components/Character/Character";
import { WovenTitle } from "@/components/WovenTitle/WovenTitle";
import styles from "./ComingSoon.module.css";

type ComingSoonProps = { title: string; text: string; pose: Pose };

/** Stands in for a section until its own change builds it. */
export function ComingSoon({ title, text, pose }: ComingSoonProps) {
  return (
    <div className={styles.wrap}>
      <Character pose={pose} />
      <div className={styles.text}>
        <WovenTitle>{title}</WovenTitle>
        <p>{text}</p>
      </div>
    </div>
  );
}
