"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { type ReactNode, Suspense, useEffect, useEffectEvent, useRef } from "react";
import { BrandMark } from "@/components/BrandMark/BrandMark";
import { Icon } from "@/components/Icon/Icon";
import { PatternBand } from "@/components/PatternBand/PatternBand";
import { isMainPage, SECTIONS, sectionOf } from "@/lib/sections";
import { usePatternMotion } from "@/motion/usePatternMotion";
import styles from "./AppFrame.module.css";

/** The fixed frame around every page: brand, menu and pattern band. */
export function AppFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const section = sectionOf(pathname);
  const pattern = usePatternMotion(section, isMainPage(pathname));
  const { leave } = pattern;

  // Links announce a move themselves; the browser's back and forward buttons do it here.
  useEffect(() => {
    const announce = () => {
      const { pathname } = window.location;
      leave(sectionOf(pathname), isMainPage(pathname));
    };
    window.addEventListener("popstate", announce);
    return () => window.removeEventListener("popstate", announce);
  }, [leave]);

  return (
    <>
      <header className={styles.header}>
        <div className={styles.bar}>
          <Link href="/" className={styles.brand} onNavigate={() => leave("bazaar")}>
            <BrandMark />
            بازارچه سنتی
          </Link>
          <nav className={styles.menu} aria-label="بخش‌های اصلی">
            {SECTIONS.map(({ id, href, label }) => (
              <Link
                key={id}
                href={href}
                aria-current={id === section ? "page" : undefined}
                onNavigate={() => leave(id)}
              >
                <Icon name={id} />
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <Suspense>
        <QueryWatcher onChange={() => leave(section)} />
      </Suspense>
      <PatternBand section={pattern.section} phase={pattern.phase} />
      <span role="status" className="visually-hidden">
        {pattern.phase === "waiting" ? "در حال آوردن صفحه" : ""}
      </span>
      <main className={styles.main}>{children}</main>
    </>
  );
}

/**
 * A new query on this page, such as an answer, drops a page that was still on its way. We stay
 * here, and nothing else would report it.
 */
function QueryWatcher({ onChange }: { onChange: () => void }) {
  const query = useSearchParams().toString();
  const report = useEffectEvent(onChange);
  // It may only start after the first press; what it starts with is no answer.
  const known = useRef(query);
  useEffect(() => {
    if (known.current === query) return;
    known.current = query;
    report();
  }, [query]);
  return null;
}
