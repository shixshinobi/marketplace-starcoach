"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

type QueryLinkProps = ComponentProps<typeof Link> & {
  href: string;
  /** The id of the part of the page that changes, when the link is not in it: it takes the focus and comes into view. */
  part?: string;
};

/**
 * Changes only the query of the page we are on, such as a filter. It works at once and asks the
 * server for nothing; opened in a new tab it is an ordinary link.
 */
export function QueryLink({ href, part, ...rest }: QueryLinkProps) {
  return (
    <Link
      {...rest}
      href={href}
      prefetch={false}
      onNavigate={(event) => {
        event.preventDefault();
        // Pressing what is already chosen would only add a step to Back.
        const isHere = new URL(href, window.location.href).href === window.location.href;
        if (!isHere) window.history.pushState(null, "", href);
        const target = part && document.getElementById(part);
        if (!target) return;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start" });
      }}
    />
  );
}
