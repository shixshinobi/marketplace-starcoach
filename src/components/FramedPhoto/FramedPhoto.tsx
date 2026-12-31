"use client";

import { useEffect, useRef, useState } from "react";
import { Jadval } from "@/components/Jadval/Jadval";
import { Pattern } from "@/components/Pattern/Pattern";
import { TERMEH } from "@/motifs/crafts";
import styles from "./FramedPhoto.module.css";

type FramedPhotoProps = { src?: string; sizes?: string };

/** The bazaar's own photos, but not those of a سازنده, are there in two sizes. */
const setOf = (src: string) =>
  src.startsWith("/photos/") ? `${src} 480w, ${src.replace("-480.", "-800.")} 800w` : undefined;

/** A photo in its ruled frame, beside a text that names it. Without a working photo, the frame shows the pattern instead. */
export function FramedPhoto({ src, sizes }: FramedPhotoProps) {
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
          srcSet={setOf(src)}
          sizes={setOf(src) && sizes}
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
