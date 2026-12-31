import Link from "next/link";
import { FramedPhoto } from "@/components/FramedPhoto/FramedPhoto";
import { formatBaha } from "@/lib/format";
import type { CardItem } from "@/lib/item";
import styles from "./ItemCard.module.css";

export function ItemCard({ item }: { item: CardItem }) {
  return (
    <Link href={`/items/${item.id}`} className={styles.card}>
      <FramedPhoto src={item.photo} srcSet={item.photoSet} sizes="(min-width: 768px) 260px, 45vw" />
      <span className={styles.name}>{item.name}</span> <span>{formatBaha(item.baha)}</span>
    </Link>
  );
}
