import type { SectionId } from "@/lib/sections";

/* Decides what the tiles do; it knows nothing about React, Next.js or how they are drawn. */

export type TilePhase = "settled" | "leaving" | "waiting" | "returning";
export type TileState = {
  phase: TilePhase;
  /** The arrangement on screen: the old one while leaving, the new one while returning. */
  section: SectionId;
};

/** In milliseconds; kept here and not in tokens.css because they also run timers. `stagger` is the most a tile starts after the first one. */
export const TILE_TIMES = {
  leave: 260,
  return: 400,
  stagger: 60,
  waitAfter: 300,
} as const;

type Options = {
  onChange: (state: TileState) => void;
  prefersReducedMotion: () => boolean;
};

export function createTileController(initial: SectionId, options: Options) {
  let state: TileState = { phase: "settled", section: initial };
  let target = initial;
  let arrived = true;
  /** The tiles have finished leaving. */
  let isOut = false;
  let moveTimer: ReturnType<typeof setTimeout> | undefined;
  let waitTimer: ReturnType<typeof setTimeout> | undefined;

  function change(phase: TilePhase, section = state.section) {
    state = { phase, section };
    options.onChange(state);
  }

  function comeBackIfReady() {
    if (!isOut || !arrived) return;
    clearTimeout(waitTimer);
    isOut = false;
    change("returning", target);
    moveTimer = setTimeout(() => change("settled"), TILE_TIMES.return + TILE_TIMES.stagger);
  }

  function startLeaving() {
    clearTimeout(moveTimer);
    change("leaving");
    moveTimer = setTimeout(() => {
      isOut = true;
      comeBackIfReady();
    }, TILE_TIMES.leave + TILE_TIMES.stagger);
  }

  function startWaitClock() {
    clearTimeout(waitTimer);
    waitTimer = setTimeout(() => {
      if (!arrived) change("waiting");
    }, TILE_TIMES.waitAfter);
  }

  return {
    /** The user chose a section; its page may not be ready yet. */
    leave(section: SectionId) {
      if (section === target) return;
      target = section;
      arrived = false;
      if (state.phase !== "waiting") startWaitClock();
      if (options.prefersReducedMotion()) return;
      if (state.phase === "settled" || state.phase === "returning") startLeaving();
    },

    /** A section's page is on screen. */
    arrive(section: SectionId) {
      if (section !== target) {
        // Either an outdated choice, or a move that nobody announced with `leave`.
        if (!arrived) return;
        this.leave(section);
      }
      if (arrived) return;
      arrived = true;
      clearTimeout(waitTimer);
      if (options.prefersReducedMotion()) return change("settled", target);
      comeBackIfReady();
    },

    /** Goes to a section's arrangement at once and drops any motion still going on. */
    jump(section: SectionId) {
      clearTimeout(moveTimer);
      clearTimeout(waitTimer);
      target = section;
      arrived = true;
      isOut = false;
      if (state.phase !== "settled" || state.section !== section) change("settled", section);
    },

    dispose() {
      clearTimeout(moveTimer);
      clearTimeout(waitTimer);
    },
  };
}
