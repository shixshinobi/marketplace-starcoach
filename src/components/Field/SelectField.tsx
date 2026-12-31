import type { ComponentProps } from "react";
import { FieldFrame, type FieldTexts } from "./FieldFrame";

type SelectFieldProps = Omit<ComponentProps<"select">, "id" | "className"> & FieldTexts;

export function SelectField({ label, hint, error, children, ...select }: SelectFieldProps) {
  return (
    <FieldFrame label={label} hint={hint} error={error}>
      {(ties) => (
        <select {...select} {...ties}>
          {children}
        </select>
      )}
    </FieldFrame>
  );
}
