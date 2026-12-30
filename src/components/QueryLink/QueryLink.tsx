"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

/**
 * Changes only the query of the page we are on, such as a filter. It works at once and asks the
 * server for nothing; opened in a new tab it is an ordinary link.
 */
export function QueryLink({ href, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  return (
    <Link
      {...rest}
      href={href}
      prefetch={false}
      onNavigate={(event) => {
        event.preventDefault();
        window.history.pushState(null, "", href);
      }}
    />
  );
}
