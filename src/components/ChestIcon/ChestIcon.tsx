import styles from "./ChestIcon.module.css";

type ChestIconProps = {
  isFull: boolean;
  /** What has just happened to it. Without this it only stands there. */
  move?: "in" | "out";
};

/** The chest of گنجه‌ی من: its lid opens, a star goes in or comes out, and it closes again. */
export function ChestIcon({ isFull, move }: ChestIconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={styles.chest}
      data-chest={isFull ? "full" : "empty"}
      data-move={move}
      aria-hidden="true"
    >
      <path className={styles.lid} d="M4 15V12a6 6 0 0 1 6-6h12a6 6 0 0 1 6 6v3Z" />
      <path className={styles.star} d="M18.90 14.00L16.92 15.42L17.32 17.82L14.92 17.42L13.50 19.40L12.08 17.42L9.68 17.82L10.08 15.42L8.10 14.00L10.08 12.58L9.68 10.18L12.08 10.58L13.50 8.60L14.92 10.58L17.32 10.18L16.92 12.58Z" />
      <path className={styles.box} d="M4 15h24v11H4Z" />
      <path className={styles.bands} d="M9.5 15v11M22.5 15v11" />
      <path className={styles.clasp} d="M16 13.6 18.6 17 16 20.4 13.4 17Z" />
    </svg>
  );
}
