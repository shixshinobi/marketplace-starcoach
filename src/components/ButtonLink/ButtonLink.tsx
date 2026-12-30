import Link from "next/link";
import type { ReactNode } from "react";
import styles from "@/components/Button/Button.module.css";
import { QueryLink } from "@/components/QueryLink/QueryLink";

type ButtonLinkProps = {
  href: string;
  variant?: "main" | "quiet" | "link";
  /** It stays on this page and only changes its query. */
  stays?: boolean;
  children: ReactNode;
};

/** Goes somewhere, but looks like a button. */
export function ButtonLink({ href, variant = "quiet", stays, children }: ButtonLinkProps) {
  const className = `${styles.button} ${styles[variant]}`;
  const Tag = stays ? QueryLink : Link;
  return (
    <Tag href={href} className={className}>
      {children}
    </Tag>
  );
}
