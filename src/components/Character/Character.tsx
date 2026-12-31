import { Jadval } from "@/components/Jadval/Jadval";
import styles from "./Character.module.css";
import sizes from "./sizes.json";

/** Every picture made by `npm run characters`; its size reserves the space before it loads. */
export type Pose = keyof typeof sizes;
type Picture = { full: Size; bust?: Size };
type Size = { width: number; height: number };

/** A guide next to a text that already says the message, so screen readers skip it. */
export function Character({ pose, size = "full" }: { pose: Pose; size?: "full" | "small" }) {
  const { full, bust }: Picture = sizes[pose];
  if (size === "small" && bust) {
    return (
      <span data-character className={styles.bust}>
        <Jadval>
          <img src={`/characters/${pose}-bust.webp`} {...bust} alt="" />
        </Jadval>
      </span>
    );
  }
  return (
    <img
      data-character
      className={size === "small" ? `${styles.full} ${styles.compact}` : styles.full}
      src={`/characters/${pose}.webp`}
      {...full}
      alt=""
    />
  );
}
