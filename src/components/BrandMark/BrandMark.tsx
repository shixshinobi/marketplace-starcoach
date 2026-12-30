import { brandMark } from "@/motifs/geometry";
import { Shapes } from "@/motifs/Shapes";

export function BrandMark({ size = 32 }: { size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" style={{ flex: "none" }}>
      <Shapes shapes={brandMark()} />
    </svg>
  );
}
