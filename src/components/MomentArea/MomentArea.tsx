"use client";

import { type ReactNode, useEffect, useId, useRef } from "react";
import styles from "./MomentArea.module.css";

type MomentAreaProps = {
  /** Names the moment. When it changes, the new title takes over from the old one. */
  moment: string;
  title: string;
  /** On a wide screen, a drawing that rises at the empty end of the area. */
  ornament?: ReactNode;
  children?: ReactNode;
};

/** The one part of a page that changes with the moment; everything around it stays put. */
export function MomentArea({ moment, title, ornament, children }: MomentAreaProps) {
  const id = useId();
  const area = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef(moment);

  useEffect(() => {
    if (shown.current === moment) return;
    shown.current = moment;
    // The pressed button is usually gone by now, which leaves focus on the body.
    const focused = document.activeElement;
    const isOurs = !focused || focused === document.body || area.current?.contains(focused);
    if (isOurs) heading.current?.focus({ preventScroll: true });
  }, [moment]);

  return (
    <section ref={area} className={ornament ? `${styles.area} ${styles.ornate}` : styles.area} aria-labelledby={id}>
      <h2 ref={heading} id={id} tabIndex={-1}>
        {title}
      </h2>
      {children}
      {ornament && <div className={styles.ornament}>{ornament}</div>}
    </section>
  );
}
