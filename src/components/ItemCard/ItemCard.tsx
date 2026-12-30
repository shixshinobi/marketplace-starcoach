import Link from "next/link";
import { LeafPhoto } from "@/components/LeafPhoto/LeafPhoto";
import { formatBaha } from "@/lib/format";
import type { Item } from "@/lib/item";
import styles from "./ItemCard.module.css";

export function ItemCard({ item }: { item: Item }) {
  return (
    <Link href={`/items/${item.id}`} className={styles.card}>
      <LeafPhoto src={item.photo} />
      <span className={styles.name}>{item.name}</span> <span>{formatBaha(item.baha)}</span>
    </Link>
  );
}
