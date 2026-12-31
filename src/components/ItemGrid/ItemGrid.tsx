import { ItemCard } from "@/components/ItemCard/ItemCard";
import type { CardItem } from "@/lib/item";
import styles from "./ItemGrid.module.css";

/** Cards side by side: two on a phone, up to four on a wide screen. */
export function ItemGrid({ items }: { items: readonly CardItem[] }) {
  return (
    <ul className={styles.grid}>
      {items.map((item) => (
        <li key={item.id}>
          <ItemCard item={item} />
        </li>
      ))}
    </ul>
  );
}
