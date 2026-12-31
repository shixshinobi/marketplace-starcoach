"use client";

import { useIsKept } from "@/lib/useMyHojreh";
import styles from "./NotKept.module.css";

/** Warns, only when it is so, that this browser did not keep what was just written. */
export function NotKept() {
  const isKept = useIsKept();
  return <div role="alert">{!isKept && <NotKeptWarning />}</div>;
}

export const NotKeptWarning = () => (
  <p className={styles.warning}>
    این مرورگر جایی برای نگه داشتن این ساخته ندارد و با بستن یا تازه کردن صفحه از دست می‌رود. اگر
    ساخته‌ای قدیمی را بردارید، جا باز می‌شود.
  </p>
);
