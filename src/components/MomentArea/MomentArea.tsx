"use client";

import { type ReactNode, useId, useLayoutEffect, useRef } from "react";
import { motionTokens } from "@/motion/tokens";
import { prefersReducedMotion } from "@/motion/prefersReducedMotion";
import styles from "./MomentArea.module.css";

type MomentAreaProps = {
  /** For a link elsewhere on the page that leads here. */
  id?: string;
  /** Names the moment. When it changes, the new title takes over from the old one. */
  moment: string;
  title: string;
  /** On a wide screen, a drawing that rises at the empty end of the area. */
  ornament?: ReactNode;
  children?: ReactNode;
};

/** The new title and answers come in one after the other; who and what stays, such as the guide, does not move. */
function comeIn(area: HTMLElement | null) {
  if (!area || prefersReducedMotion()) return;
  const { curve, time } = motionTokens(area);
  area.querySelectorAll(":scope > h2, [data-fresh]").forEach((part, i) => {
    part.animate([{ opacity: 0, transform: "translateY(8px)" }, {}], {
      duration: time("--enter"),
      delay: i * time("--enter-gap"),
      easing: curve("--ease-out"),
      fill: "backwards",
    });
  });
}

/** The one part of a page that changes with the moment; everything around it stays put. */
export function MomentArea({ id, moment, title, ornament, children }: MomentAreaProps) {
  const titleId = useId();
  const area = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef(moment);

  useLayoutEffect(() => {
    if (shown.current === moment) return;
    shown.current = moment;
    comeIn(area.current);
    // The pressed button is usually gone by now, which leaves focus on the body.
    const focused = document.activeElement;
    const isOurs = !focused || focused === document.body || area.current?.contains(focused);
    if (!isOurs || !heading.current) return;
    heading.current.focus({ preventScroll: true });
    // Nothing moves while the new title is in view already.
    heading.current.scrollIntoView({ block: "nearest" });
  }, [moment]);

  return (
    <section
      ref={area}
      id={id}
      tabIndex={id ? -1 : undefined}
      className={ornament ? `${styles.area} ${styles.ornate}` : styles.area}
      aria-labelledby={titleId}
    >
      <h2 ref={heading} id={titleId} tabIndex={-1}>
        {title}
      </h2>
      {children}
      {ornament && <div className={styles.ornament}>{ornament}</div>}
    </section>
  );
}
