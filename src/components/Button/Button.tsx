"use client";

import type { ComponentProps } from "react";
import styles from "./Button.module.css";

type ButtonProps = ComponentProps<"button"> & {
  variant?: "main" | "quiet" | "link";
  /** The action is running: a second press is ignored and the state is announced. */
  busy?: boolean;
};

export function Button({
  variant = "main",
  busy = false,
  type = "button",
  className,
  onClick,
  children,
  ...rest
}: ButtonProps) {
  return (
    <>
      <button
        {...rest}
        type={type}
        className={[styles.button, styles[variant], className].filter(Boolean).join(" ")}
        aria-busy={busy || undefined}
        aria-disabled={busy || undefined}
        onClick={(event) => {
          if (busy) return event.preventDefault();
          onClick?.(event);
        }}
      >
        {children}
      </button>
      <span role="status" className="visually-hidden">
        {busy ? "در حال انجام" : ""}
      </span>
    </>
  );
}
