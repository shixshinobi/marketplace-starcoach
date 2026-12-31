import { type ReactNode, useId } from "react";
import styles from "./Field.module.css";

export type FieldTexts = {
  label: string;
  hint?: string;
  /** What is wrong and how to fix it. */
  error?: string;
};

type Ties = { id: string; "aria-invalid"?: true; "aria-describedby"?: string };

/** The label above a control, and the hint and error that are read out with it. */
export function FieldFrame({
  label,
  hint,
  error,
  children,
}: FieldTexts & { children: (ties: Ties) => ReactNode }) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      {hint && (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      )}
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy || undefined,
      })}
      {error && (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
