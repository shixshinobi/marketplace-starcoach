import type { ReactNode } from "react";
import { CATEGORIES, type CategoryId } from "@/lib/categories";
import styles from "./Icon.module.css";

type ActionIcon =
  | "bazaar"
  | "messages"
  | "hojreh"
  | "phone"
  | "copy"
  | "done"
  | "camera"
  | "edit"
  | "remove";
export type IconName = ActionIcon | CategoryId;

const { warm } = styles;

/* One line and one warm fill each, on a 32 by 32 ground, as the chest of گنجه‌ی من. */
const DRAWINGS: Record<IconName, ReactNode> = {
  // The awning over a stall.
  bazaar: (
    <>
      <path d="M6 16v11h20V16M6 21.5h20" />
      <g className={styles.awning}>
        <path className={warm} d="M6 5h20l3 8H3Z" />
        <path d="M3 13a3.25 3.25 0 0 0 6.5 0a3.25 3.25 0 0 0 6.5 0a3.25 3.25 0 0 0 6.5 0a3.25 3.25 0 0 0 6.5 0" />
        <path d="M11 5l-1.5 8M16 5v8M21 5l1.5 8" />
      </g>
    </>
  ),
  messages: (
    <>
      <path className={`${warm} ${styles.reply}`} d="M12 12h16v11h-3v4.5L20.5 23H12Z" />
      <g className={styles.word}>
        <path className={styles.plain} d="M4 5h17v11H11.5L7 20.5V16H4Z" />
        <path d="M8.5 10.5h8" />
      </g>
    </>
  ),
  // A wooden door of two leaves, each with its ring to knock.
  hojreh: (
    <>
      <path className={styles.plain} d="M7 5h18v23H7Z" />
      <g className={styles.leftLeaf}>
        <path className={warm} d="M7 5h9v23H7ZM7 10.5h9M7 22.5h9" />
        <circle cx="12" cy="16.5" r="2" />
      </g>
      <g className={styles.rightLeaf}>
        <path className={warm} d="M16 5h9v23h-9ZM16 10.5h9M16 22.5h9" />
        <circle cx="20" cy="16.5" r="2" />
      </g>
      <path d="M4.5 5h23M3.5 28h25" />
    </>
  ),
  phone: (
    <path
      className={`${warm} ${styles.handset}`}
      d="M9 4l4 1l1.5 6l-3 2.5a16 16 0 0 0 7 7l2.5-3l6 1.5l1 4c0 2.5-2 4.5-4.5 4.5C13.5 27.5 4.5 18.5 4.5 8.5C4.5 6 6.5 4 9 4Z"
    />
  ),
  copy: (
    <>
      <path className={warm} d="M6 4h15v17H6Z" />
      <g className={styles.sheet}>
        <path className={styles.plain} d="M11 10h15v18H11Z" />
        <path d="M15 16h7M15 21h7" />
      </g>
    </>
  ),
  done: <path className={styles.tick} pathLength="1" d="M5 17l7.5 7.5L27 8" />,
  camera: (
    <>
      <path className={warm} d="M4 10h6l2.5-4h7l2.5 4h6v16H4Z" />
      <circle className={`${styles.plain} ${styles.lens}`} cx="16" cy="17.5" r="5" />
      <path d="M24.5 13.5h.1" />
    </>
  ),
  edit: (
    <g className={styles.pen}>
      <path className={warm} d="M21 4.5l6.5 6.5L12 26.5L4.5 27.5L5.5 20Z" />
      <path d="M17.5 8l6.5 6.5M5.5 20l6.5 6.5" />
    </g>
  ),
  remove: (
    <>
      <path className={warm} d="M7.5 10l1.5 17.5h14L24.5 10Z" />
      <path d="M13.5 15v8M18.5 15v8" />
      <path className={styles.cover} d="M4.5 10h23M12 10V5h8v5" />
    </>
  ),
  jewellery: (
    <>
      <circle cx="16" cy="20" r="8" />
      <path className={warm} d="M11.5 3.5h9l3 4L16 14L8.5 7.5Z" />
      <path d="M8.5 7.5h15" />
    </>
  ),
  pottery: (
    <>
      <path d="M20.5 9C27 6.5 28.5 14.5 24.5 18" />
      <path
        className={warm}
        d="M11.5 4h8v5c4 2 5.5 5 5.5 9c0 5-2.5 8-5 10h-9c-2.5-2-5-5-5-10c0-4 1.5-7 5.5-9Z"
      />
      <path d="M6.5 16.5h18M7.5 21.5h16.5" />
    </>
  ),
  textiles: (
    <>
      <path d="M7 7h18v18H7ZM9 3.5V7M13.7 3.5V7M18.3 3.5V7M23 3.5V7M9 25v3.5M13.7 25v3.5M18.3 25v3.5M23 25v3.5" />
      <path className={warm} d="M16 9.5l6.5 6.5l-6.5 6.5L9.5 16Z" />
      <path d="M16 13.5l2.5 2.5l-2.5 2.5L13.5 16Z" />
    </>
  ),
  // A leather satchel.
  "wood-leather": (
    <>
      <path d="M11 10V7.5a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3V10M5 14v11c0 1.2.8 2 2 2h18c1.2 0 2-.8 2-2V14" />
      <path className={warm} d="M5 10h22v5c0 3.5-3 5-7 5h-8c-4 0-7-1.5-7-5Z" />
      <path className={styles.plain} d="M14 17.5h4v5h-4Z" />
    </>
  ),
  // A lantern.
  decor: (
    <>
      <path d="M12.5 8h7l4.5 5v11H8V13ZM8 13h16M7 28h18v-4H7ZM16 8V5" />
      <circle cx="16" cy="4" r="1.5" />
      <path className={warm} d="M16 14.500c3 2.5 2.5 6.5 0 6.500s-3-4 0-6.500Z" />
    </>
  ),
  food: (
    <>
      <path d="M9 4h14v5H9Z" />
      <path className={warm} d="M9 9h14l3 4.500V26c0 1.2-.8 2-2 2H8c-1.2 0-2-.8-2-2V13.500Z" />
      <path className={styles.plain} d="M10.5 16h11v7h-11Z" />
    </>
  ),
};

const isThing = (name: IconName) => CATEGORIES.some(({ id }) => id === name);

type IconProps = {
  name: IconName;
  /** For a place with little room. */
  size?: "small" | "normal";
  /** Rings once as it comes in. */
  rings?: boolean;
};

/** A small drawing beside a text that already says the same, so screen readers skip it. */
export function Icon({ name, size = "normal", rings }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={`${styles.icon} ${styles[size]} ${rings ? styles.rings : ""} ${isThing(name) ? styles.thing : ""}`}
      data-icon={name}
      aria-hidden="true"
    >
      {DRAWINGS[name]}
    </svg>
  );
}
