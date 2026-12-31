import Link from "next/link";
import type { ReactNode } from "react";
import styles from "@/components/Button/Button.module.css";
import { QueryLink } from "@/components/QueryLink/QueryLink";

type ButtonLinkProps = {
  href: string;
  variant?: "main" | "quiet" | "link";
  /** It stays on this page and only changes its query; an id names the part to go to. */
  stays?: boolean | string;
  onClick?: () => void;
  children: ReactNode;
};

/** Goes somewhere, but looks like a button. */
export function ButtonLink({ href, variant = "quiet", stays, onClick, children }: ButtonLinkProps) {
  const className = `${styles.button} ${styles[variant]}`;
  if (!stays) {
    return (
      <Link href={href} className={className} onClick={onClick}>
        {children}
      </Link>
    );
  }
  return (
    <QueryLink href={href} className={className} part={stays === true ? undefined : stays} onClick={onClick}>
      {children}
    </QueryLink>
  );
}
