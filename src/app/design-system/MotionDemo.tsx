"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button/Button";
import { TileBand } from "@/components/TileBand/TileBand";
import { SECTIONS, type SectionId } from "@/lib/sections";
import { useTileMotion } from "@/motion/useTileMotion";
import styles from "./page.module.css";

/** Plays the tile motion without real pages, so the slow case can be seen at any time. */
export function MotionDemo() {
  const [current, setCurrent] = useState<SectionId>("bazaar");
  const [isSlow, setIsSlow] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const tiles = useTileMotion(current);

  useEffect(() => () => clearTimeout(timer.current), []);

  function go(section: SectionId) {
    tiles.leave(section);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCurrent(section), isSlow ? 1500 : 60);
  }

  return (
    <>
      <TileBand section={tiles.section} phase={tiles.phase} />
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
