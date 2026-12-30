"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/BrandMark/BrandMark";
import { TileBand } from "@/components/TileBand/TileBand";
import { SECTIONS, sectionOf } from "@/lib/sections";
import styles from "./AppFrame.module.css";

/** The fixed frame around every page: brand, menu and tile band. */
export function AppFrame({ children }: { children: ReactNode }) {
  const section = sectionOf(usePathname());
  return (
    <>
      <header className={styles.header}>
        <div className={styles.bar}>
          <Link href="/" className={styles.brand}>
            <BrandMark />
            بازارچه سنتی
          </Link>
          <nav className={styles.menu} aria-label="بخش‌های اصلی">
            {SECTIONS.map(({ id, href, label }) => (
              <Link key={id} href={href} aria-current={id === section ? "page" : undefined}>
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <TileBand section={section} />
      <main className={styles.main}>{children}</main>
    </>
  );
}
