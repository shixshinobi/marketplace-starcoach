"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { SectionId } from "@/lib/sections";
import { prefersReducedMotion } from "./prefersReducedMotion";
import { createTileController, type TileState } from "./tileController";

/** `current` is the section on screen. Call `leave` as soon as the user picks another one. */
export function useTileMotion(current: SectionId) {
  const [state, setState] = useState<TileState>({ phase: "settled", section: current });
  const [controller] = useState(() =>
    createTileController(current, { onChange: setState, prefersReducedMotion }),
  );
  const onScreen = useRef(current);

  useEffect(() => {
    onScreen.current = current;
    controller.arrive(current);
  }, [controller, current]);

  useEffect(() => () => controller.dispose(), [controller]);

  const leave = useCallback(
    (section: SectionId) => {
      controller.leave(section);
      // Back to where we still are: no page is coming, so nothing else would report it.
      if (section === onScreen.current) controller.arrive(section);
    },
    [controller],
  );

  return { ...state, leave };
}
