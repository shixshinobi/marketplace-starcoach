"use client";

import { useLayoutEffect, useRef } from "react";
import type { SectionId } from "@/lib/sections";
import { boteh, khatam, kilim } from "@/motifs/geometry";
import { Shapes } from "@/motifs/Shapes";
import { TILE_TIMES, type TilePhase } from "@/motion/tileController";
import styles from "./TileBand.module.css";
import { ARRANGEMENTS, TILES } from "./tiles";

/** A curve from tokens.css; the animation API cannot read CSS variables itself. */
const curve = (band: HTMLElement, name: "--ease-out" | "--ease-in-out") =>
  getComputedStyle(band).getPropertyValue(name).trim();

const WAITING = [
  khatam(["main", "surface", "second"]),
  kilim(["second", "accent", "surface"]),
  boteh(["main", "surface", "accent"]),
];

type Flight = { tile: HTMLElement; away: string; tilt: number; delay: number };

/** Each tile's way out: straight to the nearer side, the outer tiles first. */
function planFlights(band: HTMLElement): Flight[] {
  const width = band.offsetWidth;
  return [...band.querySelectorAll<HTMLElement>("[data-tile]")].map((tile) => {
    const centre = tile.offsetLeft + tile.offsetWidth / 2;
    const goesLeft = centre < width / 2;
    const gap = tile.offsetWidth / 2;
    const distance = goesLeft
      ? -(tile.offsetLeft + tile.offsetWidth + gap)
      : width - tile.offsetLeft + gap;
    const tilt = Number(tile.style.order) % 2 ? -1 : 1;
    const fromEdge = Math.min(centre, width - centre) / (width / 2);
    return {
      tile,
      away: `translateX(${distance}px) rotate(${goesLeft ? -40 : 40}deg)`,
      tilt,
      delay: Math.round(fromEdge * TILE_TIMES.stagger),
    };
  });
}

const stop = (tile: HTMLElement) => {
  for (const running of tile.getAnimations()) running.cancel();
};

function leave(band: HTMLElement) {
  const easeOut = curve(band, "--ease-out");
  const easeInOut = curve(band, "--ease-in-out");
  const flights = planFlights(band).map((flight) => ({
    ...flight,
    // A tile may still be on its way back; it turns around from where it is.
    from: getComputedStyle(flight.tile).transform,
  }));
  for (const { tile, away, tilt, delay, from } of flights) {
    stop(tile);
    const shake = from === "none" ? `rotate(${tilt * 7}deg) scale(0.95)` : from;
    tile.animate(
      [
        { transform: from, easing: easeOut },
        { transform: shake, offset: 0.32, easing: easeInOut },
        { transform: away },
      ],
      { duration: TILE_TIMES.leave, delay, fill: "both" },
    );
  }
}

function comeBack(band: HTMLElement) {
  const easeOut = curve(band, "--ease-out");
  for (const { tile, away, tilt, delay } of planFlights(band)) {
    stop(tile);
    tile.animate(
      [
        { transform: away, easing: easeOut },
        { transform: `rotate(${tilt * -3}deg)`, offset: 0.75, easing: "ease-out" },
        { transform: "none" },
      ],
      { duration: TILE_TIMES.return, delay: TILE_TIMES.stagger - delay, fill: "backwards" },
    );
  }
}

type TileBandProps = { section: SectionId; phase?: TilePhase };

export function TileBand({ section, phase = "settled" }: TileBandProps) {
  const band = useRef<HTMLDivElement>(null);
  const before = useRef(phase);
  const arrangement = ARRANGEMENTS[section];

  useLayoutEffect(() => {
    if (!band.current) return;
    if (phase === "leaving") leave(band.current);
    if (phase === "returning") comeBack(band.current);
    // A motion that was dropped half-way: the tiles are still out, or on their way.
    if (phase === "settled" && (before.current === "leaving" || before.current === "waiting")) {
      band.current.querySelectorAll<HTMLElement>("[data-tile]").forEach(stop);
    }
    before.current = phase;
  }, [phase]);

  return (
    <div ref={band} className={styles.band} data-phase={phase} aria-hidden="true">
      {TILES.map(({ ground, shapes }, id) => (
        <div
          key={id}
          data-tile={id}
          className={styles.tile}
          style={{ order: arrangement.indexOf(id), backgroundColor: `var(--${ground})` }}
        >
          <svg viewBox="0 0 100 100">
            <Shapes shapes={shapes} />
          </svg>
        </div>
      ))}
      <div className={styles.waiting} data-waiting>
        {WAITING.map((shapes, i) => (
          <svg key={i} viewBox="0 0 100 100">
            <Shapes shapes={shapes} />
          </svg>
        ))}
      </div>
    </div>
  );
}
