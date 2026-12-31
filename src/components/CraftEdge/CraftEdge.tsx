import { Pattern } from "@/components/Pattern/Pattern";
import type { Unit } from "@/motifs/crafts";

/** A strip of one craft, exactly one unit high. */
export function CraftEdge({ unit, height }: { unit: Unit; height: number }) {
  return (
    <div aria-hidden="true" style={{ blockSize: height }}>
      <Pattern unit={unit} scale={height / unit.height} />
    </div>
  );
}
