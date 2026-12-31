"use client";

import { useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "@/motion/prefersReducedMotion";
import styles from "./ChestIcon.module.css";

const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const EASE_IN_OUT = "cubic-bezier(0.77, 0, 0.175, 1)";
const OPEN = "rotate(64deg)";
const ABOVE = { opacity: 0, transform: "translateY(-19px) rotate(-60deg)" };
const INSIDE = "translateY(7px)";

/**
 * The lid goes on from the pose it is in, which may be lifted by the pointer or half closed by an
 * earlier press. Keyframes in CSS would jump there.
 */
function play(chest: SVGSVGElement, move: "in" | "out") {
  const part = (name: string) => chest.querySelector<SVGPathElement>(`.${name}`)!;
  const [lid, star] = [part(styles.lid), part(styles.star)];
  const now = getComputedStyle(lid).transform;
  for (const running of chest.getAnimations({ subtree: true })) running.cancel();
  if (move === "in") {
    lid.animate(
      [
        { transform: now, easing: EASE_OUT },
        { transform: OPEN, offset: 0.3 },
        { transform: OPEN, offset: 0.6, easing: EASE_IN_OUT },
        { transform: "none" },
      ],
      480,
    );
    star.animate(
      [
        { ...ABOVE, easing: EASE_OUT },
        { opacity: 1, transform: "translateY(-14px) rotate(-40deg)", offset: 0.25, easing: EASE_IN_OUT },
        { opacity: 1, transform: INSIDE, offset: 0.65 },
        { opacity: 0, transform: INSIDE, offset: 0.66 },
        { opacity: 0, transform: INSIDE },
      ],
      480,
    );
    chest.animate(
      [
        { transform: "none" },
        { transform: "none", offset: 0.78, easing: EASE_OUT },
        { transform: "scale(1.07, 0.91)", offset: 0.88 },
        { transform: "none" },
      ],
      480,
    );
  } else {
    lid.animate(
      [
        { transform: now, easing: EASE_OUT },
        { transform: OPEN, offset: 0.35 },
        { transform: OPEN, offset: 0.55, easing: EASE_IN_OUT },
        { transform: "none" },
      ],
      360,
    );
    star.animate(
      [
        { opacity: 1, transform: INSIDE },
        { opacity: 1, transform: INSIDE, offset: 0.15, easing: EASE_OUT },
        { opacity: 1, transform: "translateY(-14px) rotate(30deg)", offset: 0.6 },
        { opacity: 0, transform: "translateY(-19px) rotate(60deg)" },
      ],
      360,
    );
  }
}

type ChestIconProps = {
  isFull: boolean;
  /** What has just happened to it. It stays closed until this is gone, and then lifts its lid for a pointer again. */
  move?: "in" | "out";
};

/** The chest of گنجه‌ی من: its lid opens, a star goes in or comes out, and it closes again. */
export function ChestIcon({ isFull, move }: ChestIconProps) {
  const chest = useRef<SVGSVGElement>(null);

  // Before the next paint, so that the new look is never seen without its motion.
  useLayoutEffect(() => {
    if (move && chest.current && !prefersReducedMotion()) play(chest.current, move);
  }, [move]);

  return (
    <svg
      ref={chest}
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
