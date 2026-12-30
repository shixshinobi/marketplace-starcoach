import styles from "./Character.module.css";

/** Pixel sizes of the files made by `npm run characters`; they reserve the space before loading. */
const POSES = {
  "karim-hello": { width: 426, height: 840, bust: true },
  "karim-joy": { width: 531, height: 840, bust: true },
  "golab-ask": { width: 365, height: 840, bust: true },
  "mahrokh-hello": { width: 319, height: 840, bust: true },
  "mahrokh-chest": { width: 800, height: 840, bust: false },
} as const;

export type Pose = keyof typeof POSES;

/** A guide next to a text that already says the message, so screen readers skip it. */
export function Character({ pose, size = "full" }: { pose: Pose; size?: "full" | "small" }) {
  const { width, height, bust } = POSES[pose];
  if (size === "small" && bust) {
    return (
      <span data-leaf data-character className={styles.leaf}>
        <img src={`/characters/${pose}-bust.webp`} width={371} height={415} alt="" />
      </span>
    );
  }
  return (
    <img
      data-character
      className={[styles.full, size === "small" && styles.compact].filter(Boolean).join(" ")}
      src={`/characters/${pose}.webp`}
      width={width}
      height={height}
      alt=""
    />
  );
}
