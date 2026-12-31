import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ItemView } from "@/components/ItemView/ItemView";
import { findItem, ITEMS } from "@/data/items";
import { findMaker } from "@/data/makers";

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = () => ITEMS.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = findItem((await params).id);
  return item ? { title: item.name, description: item.description } : {};
}

export default async function ItemPage({ params }: Props) {
  const item = findItem((await params).id);
  const maker = item && findMaker(item.makerId);
  if (!item || !maker) notFound();
  return <ItemView item={item} maker={maker} items={ITEMS} />;
}
