import type { ComponentProps } from "react";
import { FieldFrame, type FieldTexts } from "./FieldFrame";

type TextAreaProps = Omit<ComponentProps<"textarea">, "id" | "className"> & FieldTexts;

/** A field for more than one line. */
export function TextArea({ label, hint, error, ...area }: TextAreaProps) {
  return (
    <FieldFrame label={label} hint={hint} error={error}>
      {(ties) => <textarea rows={3} {...area} {...ties} />}
    </FieldFrame>
  );
}
