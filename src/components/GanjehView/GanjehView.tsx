"use client";

import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { EmptyChest } from "@/components/EmptyChest/EmptyChest";
import { ItemGrid } from "@/components/ItemGrid/ItemGrid";
import type { Item } from "@/lib/item";
import { useSavedItems } from "@/lib/useGanjeh";

/** The saved ساخته‌ها, the last one first. */
export function GanjehView({ items }: { items: readonly Item[] }) {
  const saved = useSavedItems(items);
  // Not known yet: a full گنجه must not be called empty for a moment.
  if (!saved) return null;
  if (saved.length > 0) return <ItemGrid items={saved} />;
  return (
    <EmptyChest text="هنوز چیزی در گنجه نگذاشته‌اید. هر ساخته‌ای را که پسندیدید، این‌جا نگه دارید.">
      <ButtonLink href="/items">گشتی در بازارچه</ButtonLink>
    </EmptyChest>
  );
}
