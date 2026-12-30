import type { Readiness } from "@/lib/item";
import styles from "./ReadinessTag.module.css";

const LABELS: Record<Readiness, string> = { ready: "آماده", "made-to-order": "سفارشی" };

export function ReadinessTag({ readiness }: { readiness: Readiness }) {
  return <span className={[styles.tag, styles[readiness]].join(" ")}>{LABELS[readiness]}</span>;
}
