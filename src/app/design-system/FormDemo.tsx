"use client";

import { type FormEvent, useRef, useState } from "react";
import { Button } from "@/components/Button/Button";
import { Field } from "@/components/Field/Field";
import styles from "./page.module.css";

/** How a form answers an empty field: it says what is needed and takes the user there. */
export function FormDemo() {
  const [error, setError] = useState<string>();
  const input = useRef<HTMLInputElement>(null);

  function check(event: FormEvent) {
    event.preventDefault();
    if (input.current?.value.trim()) return setError(undefined);
    setError("نامی کوتاه بنویسید تا خریدار آن را پیدا کند.");
    input.current?.focus();
  }

  return (
    <form className={styles.form} onSubmit={check}>
      <Field ref={input} label="نام ساخته" hint="مثلا کاسه‌ی آبی" error={error} />
      <Button type="submit">ادامه</Button>
    </form>
  );
}
