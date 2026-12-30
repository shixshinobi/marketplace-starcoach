"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { BrandMark } from "@/components/BrandMark/BrandMark";
import { TileBand } from "@/components/TileBand/TileBand";
import { isMainPage, SECTIONS, sectionOf } from "@/lib/sections";
import { useTileMotion } from "@/motion/useTileMotion";
import styles from "./AppFrame.module.css";

/** The fixed frame around every page: brand, menu and tile band. */
export function AppFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const section = sectionOf(pathname);
  const tiles = useTileMotion(section, isMainPage(pathname));
  const { leave } = tiles;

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
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <TileBand section={tiles.section} phase={tiles.phase} />
      <span role="status" className="visually-hidden">
        {tiles.phase === "waiting" ? "در حال آوردن صفحه" : ""}
      </span>
      <main className={styles.main}>{children}</main>
    </>
  );
}
