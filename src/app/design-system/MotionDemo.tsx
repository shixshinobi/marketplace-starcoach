"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button/Button";
import { PatternBand } from "@/components/PatternBand/PatternBand";
import { SECTIONS, type SectionId } from "@/lib/sections";
import { usePatternMotion } from "@/motion/usePatternMotion";
import styles from "./page.module.css";

/** Plays the motion of the pattern without real pages, so the slow case can be seen at any time. */
export function MotionDemo() {
  const [current, setCurrent] = useState<SectionId>("bazaar");
  const [isSlow, setIsSlow] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pattern = usePatternMotion(current);

  useEffect(() => () => clearTimeout(timer.current), []);

  function go(section: SectionId) {
    pattern.leave(section);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCurrent(section), isSlow ? 1500 : 60);
  }

  return (
    <>
      <PatternBand section={pattern.section} phase={pattern.phase} />
      <div className={styles.row}>
        {SECTIONS.map(({ id, label }) => (
          <Button key={id} variant="quiet" onClick={() => go(id)}>
            {label}
          </Button>
        ))}
        <label className={styles.check}>
          <input type="checkbox" checked={isSlow} onChange={() => setIsSlow(!isSlow)} />
          اینترنت کند
        </label>
      </div>
    </>
  );
}
