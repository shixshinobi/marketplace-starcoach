import { SHAMSEH } from "@/motifs/crafts";
import { Shapes } from "@/motifs/Shapes";

/** The sun that opens an old book. */
export function Shamseh() {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" style={{ display: "block", inlineSize: "100%" }}>
      <Shapes shapes={SHAMSEH} />
    </svg>
  );
}
