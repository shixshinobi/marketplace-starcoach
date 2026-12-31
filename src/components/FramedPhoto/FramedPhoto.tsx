"use client";

import { useEffect, useRef, useState } from "react";
import { Jadval } from "@/components/Jadval/Jadval";
import { Pattern } from "@/components/Pattern/Pattern";
import { TERMEH } from "@/motifs/crafts";
import styles from "./FramedPhoto.module.css";

type FramedPhotoProps = { src?: string; srcSet?: string; sizes?: string };

/** A photo in its ruled frame, beside a text that names it. Without a working photo, the frame shows the pattern instead. */
export function FramedPhoto({ src, srcSet, sizes }: FramedPhotoProps) {
  const image = useRef<HTMLImageElement>(null);
  const [brokenSrc, setBrokenSrc] = useState<string>();

  // The photo may already have failed before React started listening.
  useEffect(() => {
    const { complete, naturalWidth } = image.current ?? {};
    if (complete && naturalWidth === 0 && image.current?.currentSrc) setBrokenSrc(src);
  }, [src]);

  return (
    <Jadval>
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
        <span data-fallback className={styles.fallback}>
          <Pattern unit={TERMEH} />
        </span>
      )}
    </Jadval>
  );
}
