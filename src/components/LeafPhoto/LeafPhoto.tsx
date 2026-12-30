"use client";

import { useEffect, useRef, useState } from "react";
import { boteh } from "@/motifs/geometry";
import { Shapes } from "@/motifs/Shapes";
import styles from "./LeafPhoto.module.css";

type LeafPhotoProps = { src?: string; alt?: string; className?: string };

/** A photo in the leaf frame. Without a working photo, the frame shows a boteh instead. */
export function LeafPhoto({ src, alt = "", className }: LeafPhotoProps) {
  const image = useRef<HTMLImageElement>(null);
  const [brokenSrc, setBrokenSrc] = useState<string>();

  // The photo may already have failed before React started listening.
  useEffect(() => {
    const { complete, naturalWidth } = image.current ?? {};
    if (complete && naturalWidth === 0 && image.current?.currentSrc) setBrokenSrc(src);
  }, [src]);

  return (
    <span data-leaf className={[styles.leaf, className].filter(Boolean).join(" ")}>
      {src && src !== brokenSrc ? (
        <img ref={image} src={src} alt={alt} loading="lazy" onError={() => setBrokenSrc(src)} />
      ) : (
        <svg data-fallback viewBox="0 0 100 100" aria-hidden="true">
          <Shapes shapes={boteh(["surface", "main", "accent"])} />
        </svg>
      )}
    </span>
  );
}
