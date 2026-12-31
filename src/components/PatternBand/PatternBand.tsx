"use client";

import { useId, useLayoutEffect, useRef } from "react";
import type { SectionId } from "@/lib/sections";
import { boteh, khatam, kilim } from "@/motifs/geometry";
import { PATTERN } from "@/motifs/pattern";
import { Shapes } from "@/motifs/Shapes";
import { PATTERN_TIMES, type PatternPhase } from "@/motion/patternController";
import styles from "./PatternBand.module.css";

/** A curve from tokens.css; the animation API cannot read CSS variables itself. */
const curve = (band: HTMLElement, name: "--ease-out" | "--ease-in-out") =>
  getComputedStyle(band).getPropertyValue(name).trim();

const WAITING = [
  khatam(["main", "surface", "second"]),
  kilim(["second", "accent", "surface"]),
  boteh(["main", "surface", "accent"]),
];

/** Enough units side by side for a very wide screen. */
const UNITS = Array.from({ length: 40 }, (_, i) => i);

type Flight = { piece: HTMLElement; away: string; tilt: number; delay: number };

/** Each piece's way out: straight to the nearer side, the outer ones first. The ribbon is pulled out whole. */
function planFlights(stage: HTMLElement): Flight[] {
  const width = stage.offsetWidth;
  return [...stage.querySelectorAll<HTMLElement>("[data-piece]")].flatMap((piece, i) => {
    if (piece.dataset.piece === "kilim") {
      return { piece, away: `translateX(${-width - 20}px)`, tilt: 0, delay: 0 };
    }
    if (piece.offsetLeft > width) return [];
    const centre = piece.offsetLeft + piece.offsetWidth / 2;
    const goesLeft = centre < width / 2;
    const gap = piece.offsetWidth / 2;
    const distance = goesLeft
      ? -(piece.offsetLeft + piece.offsetWidth + gap)
      : width - piece.offsetLeft + gap;
    const fromEdge = Math.min(Math.max(centre, 0), Math.max(width - centre, 0)) / (width / 2);
    return {
      piece,
      away: `translateX(${distance}px) rotate(${goesLeft ? -120 : 120}deg)`,
      tilt: i % 2 ? -1 : 1,
      delay: Math.round(fromEdge * PATTERN_TIMES.stagger),
    };
  });
}

const stop = (piece: HTMLElement) => {
  for (const running of piece.getAnimations()) running.cancel();
};

function leave(stage: HTMLElement) {
  const easeOut = curve(stage, "--ease-out");
  const easeInOut = curve(stage, "--ease-in-out");
  const flights = planFlights(stage).map((flight) => ({
    ...flight,
    // A piece may still be on its way back; it turns around from where it is.
    from: getComputedStyle(flight.piece).transform,
  }));
  for (const { piece, away, tilt, delay, from } of flights) {
    stop(piece);
    const shake = from === "none" ? `rotate(${tilt * 14}deg) scale(0.94)` : from;
    piece.animate(
      [
        { transform: from, easing: easeOut },
        { transform: shake, offset: 0.32, easing: easeInOut },
        { transform: away },
      ],
      { duration: PATTERN_TIMES.leave, delay, fill: "both" },
    );
  }
  const ground = stage.querySelector<HTMLElement>("[data-ground]");
  if (!ground) return;
  const opacity = getComputedStyle(ground).opacity;
  stop(ground);
  ground.animate([{ opacity }, { opacity: 0 }], { duration: PATTERN_TIMES.leave, fill: "both" });
}

function comeBack(stage: HTMLElement) {
  const easeOut = curve(stage, "--ease-out");
  for (const { piece, away, tilt, delay } of planFlights(stage)) {
    stop(piece);
    piece.animate(
      [
        { transform: away, easing: easeOut },
        { transform: `rotate(${tilt * -5}deg)`, offset: 0.75, easing: "ease-out" },
        { transform: "none" },
      ],
      { duration: PATTERN_TIMES.return, delay: PATTERN_TIMES.stagger - delay, fill: "both" },
    );
  }
  const ground = stage.querySelector<HTMLElement>("[data-ground]");
  if (!ground) return;
  stop(ground);
  // What lies between them closes last.
  ground.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], {
    duration: PATTERN_TIMES.return + PATTERN_TIMES.stagger,
    fill: "both",
  });
}

type PatternBandProps = { section: SectionId; phase?: PatternPhase };

/**
 * The pattern across the top of every page. At rest it is one drawing; while it moves, its stars,
 * flowers and ribbon are separate pieces that leave and find each other again.
 */
export function PatternBand({ section, phase = "settled" }: PatternBandProps) {
  const stage = useRef<HTMLDivElement>(null);
  const id = useId();
  const { width, height, shapes: whole, pieces } = PATTERN;
  const parts = [...pieces.flowers, ...pieces.stars];

  useLayoutEffect(() => {
    if (!stage.current) return;
    if (phase === "leaving") leave(stage.current);
    if (phase === "returning") comeBack(stage.current);
  }, [phase]);

  return (
    <div className={styles.band} data-phase={phase} data-section={section} aria-hidden="true">
      <div ref={stage} className={styles.stage}>
        <svg className={styles.layer} data-still>
          <pattern id={`${id}field`} width={width} height={height} patternUnits="userSpaceOnUse">
            <Shapes shapes={whole} />
          </pattern>
          <rect width="100%" height={height} fill={`url(#${id}field)`} />
        </svg>
        {phase !== "settled" && (
          <>
            <svg className={styles.layer} data-ground>
              <pattern id={`${id}ground`} width={width} height={height} patternUnits="userSpaceOnUse">
                <Shapes shapes={pieces.ground} />
              </pattern>
              <pattern id={`${id}kilim`} width={width} height={pieces.kilim.height} patternUnits="userSpaceOnUse">
                <Shapes shapes={pieces.kilim.shapes} />
              </pattern>
              {parts.map(({ shapes }, kind) => (
                <g key={kind} id={`${id}piece${kind}`}>
                  <Shapes shapes={shapes} />
                </g>
              ))}
              <rect width="100%" height={height} fill={`url(#${id}ground)`} />
            </svg>
            {UNITS.map((unit) =>
              parts.map(({ x, y, size }, kind) => (
                <div
                  key={`${unit} ${kind}`}
                  data-piece
                  className={styles.piece}
                  style={{ inlineSize: size, left: unit * width + x - size / 2, top: y - size / 2 }}
                >
                  <svg viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`}>
                    <use href={`#${id}piece${kind}`} />
                  </svg>
                </div>
              )),
            )}
            <div
              data-piece="kilim"
              className={styles.ribbon}
              style={{ top: pieces.kilim.y, blockSize: pieces.kilim.height }}
            >
              <svg>
                <rect width="100%" height="100%" fill={`url(#${id}kilim)`} />
              </svg>
            </div>
          </>
        )}
      </div>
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
