"use client";

import { useEffect, useRef, useState } from "react";
import { Leaf } from "@/components/Leaf/Leaf";
import { boteh } from "@/motifs/geometry";
import { Shapes } from "@/motifs/Shapes";
import styles from "./LeafPhoto.module.css";

type LeafPhotoProps = { src?: string; srcSet?: string; sizes?: string };

/** A photo in the leaf frame, beside a text that names it. Without a working photo, the frame shows a boteh instead. */
export function LeafPhoto({ src, srcSet, sizes }: LeafPhotoProps) {
  const image = useRef<HTMLImageElement>(null);
  const [brokenSrc, setBrokenSrc] = useState<string>();

  // The photo may already have failed before React started listening.
  useEffect(() => {
    const { complete, naturalWidth } = image.current ?? {};
    if (complete && naturalWidth === 0 && image.current?.currentSrc) setBrokenSrc(src);
  }, [src]);

  return (
    <Leaf>
      {src && src !== brokenSrc ? (
        <img
          ref={image}
          src={src}
          srcSet={srcSet}
          sizes={srcSet && sizes}
          alt=""
          loading="lazy"
          onError={() => setBrokenSrc(src)}
        />
      ) : (
        <svg data-fallback className={styles.fallback} viewBox="0 0 100 100" aria-hidden="true">
          <Shapes shapes={boteh(["surface", "main", "accent"])} />
        </svg>
      )}
    </Leaf>
  );
}
