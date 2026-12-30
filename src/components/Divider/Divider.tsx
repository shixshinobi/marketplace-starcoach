import { useId } from "react";
import { STRIP } from "@/motifs/geometry";
import { Shapes } from "@/motifs/Shapes";

const HEIGHT = 26;
const STEP = 30;

export function Divider() {
  const id = useId();
  return (
    <svg width="100%" height={HEIGHT} aria-hidden="true" style={{ display: "block" }}>
      <defs>
        <pattern id={id} width={STEP * STRIP.length} height={HEIGHT} patternUnits="userSpaceOnUse">
          <rect width={STEP * STRIP.length} height={HEIGHT} fill="var(--main)" />
          {STRIP.map((shapes, i) => (
            <g key={i} transform={`translate(${i * STEP + 4} 2) scale(0.22)`}>
              <Shapes shapes={shapes} />
            </g>
          ))}
        </pattern>
      </defs>
      <rect width="100%" height={HEIGHT} fill={`url(#${id})`} />
    </svg>
  );
}
