import Link from "next/link";
import type { ComponentProps } from "react";
import styles from "./TextLink.module.css";

/** A plain link that stands alone, with room for a finger. */
export function TextLink(props: Omit<ComponentProps<typeof Link>, "className">) {
  return <Link {...props} className={styles.link} />;
}
