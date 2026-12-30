"use client";

import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { Character } from "@/components/Character/Character";
import { ItemGrid } from "@/components/ItemGrid/ItemGrid";
import type { Item } from "@/lib/item";
import { useGanjeh } from "@/lib/useGanjeh";
import styles from "./GanjehView.module.css";

/** The saved ساخته‌ها, the last one first. */
export function GanjehView({ items }: { items: readonly Item[] }) {
  const saved = useGanjeh().flatMap((id) => items.find((item) => item.id === id) ?? []);
  if (saved.length > 0) return <ItemGrid items={saved} />;
  return (
    <div className={styles.empty}>
      <Character pose="mahrokh-chest" />
      <p>هنوز چیزی در گنجه نگذاشته‌اید. هر ساخته‌ای را که پسندیدید، این‌جا نگه دارید.</p>
      <ButtonLink href="/items">گشتی در بازارچه</ButtonLink>
    </div>
  );
}
