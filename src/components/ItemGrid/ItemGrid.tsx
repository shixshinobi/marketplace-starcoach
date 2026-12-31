import type { ReactNode } from "react";
import { ItemCard } from "@/components/ItemCard/ItemCard";
import type { CardItem } from "@/lib/item";
import styles from "./ItemGrid.module.css";

type ItemGridProps = {
  items: readonly CardItem[];
  /** What stands under each card, such as its buttons. */
  below?: (item: CardItem) => ReactNode;
};

/** Cards side by side: two on a phone, up to four on a wide screen. */
export function ItemGrid({ items, below }: ItemGridProps) {
  return (
    <ul className={styles.grid}>
      {items.map((item) => (
        <li key={item.id}>
          <ItemCard item={item} />
          {below?.(item)}
        </li>
      ))}
    </ul>
  );
}
