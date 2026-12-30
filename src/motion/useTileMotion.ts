"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { SectionId } from "@/lib/sections";
import { prefersReducedMotion } from "./prefersReducedMotion";
import { createTileController, type TileState } from "./tileController";

/**
 * `current` is the section on screen. Call `leave` as soon as the user picks another one.
 * The tiles only move between main pages; for a page inside a section they change at once.
 */
export function useTileMotion(current: SectionId, isMain = true) {
  const [state, setState] = useState<TileState>({ phase: "settled", section: current });
  const [controller] = useState(() =>
    createTileController(current, { onChange: setState, prefersReducedMotion }),
  );
  const onScreen = useRef({ section: current, isMain });

  useEffect(() => {
    const canMove = onScreen.current.isMain && isMain;
    onScreen.current = { section: current, isMain };
    if (canMove) controller.arrive(current);
    else controller.jump(current);
  }, [controller, current, isMain]);

  useEffect(() => () => controller.dispose(), [controller]);

  const leave = useCallback(
    (section: SectionId, toMain = true) => {
      if (!onScreen.current.isMain || !toMain) return;
      controller.leave(section);
      // Back to where we still are: no page is coming, so nothing else would report it.
      if (section === onScreen.current.section) controller.arrive(section);
    },
    [controller],
  );

  return { ...state, leave };
}
