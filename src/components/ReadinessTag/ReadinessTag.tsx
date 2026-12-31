import type { Readiness } from "@/lib/item";
import { khatam } from "@/motifs/geometry";
import { Shapes } from "@/motifs/Shapes";
import styles from "./ReadinessTag.module.css";

const LABELS: Record<Readiness, string> = { ready: "آماده", "made-to-order": "سفارشی" };

export function ReadinessTag({ readiness }: { readiness: Readiness }) {
  return (
    <span className={`${styles.tag} ${styles[readiness]}`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <Shapes shapes={khatam(["main", "surface", "second"])} />
      </svg>
      {LABELS[readiness]}
    </span>
  );
}
