import type { ComponentProps } from "react";
import { FieldFrame, type FieldTexts } from "./FieldFrame";

type FieldProps = Omit<ComponentProps<"input">, "id" | "className"> & FieldTexts;

export function Field({ label, hint, error, ...input }: FieldProps) {
  return (
    <FieldFrame label={label} hint={hint} error={error}>
      {(ties) => <input {...input} {...ties} />}
    </FieldFrame>
  );
}
