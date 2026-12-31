import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ItemView } from "@/components/ItemView/ItemView";
import { OwnItemView } from "@/components/OwnItemView/OwnItemView";
import { findItem, ITEMS } from "@/data/items";
import { findMaker } from "@/data/makers";
import { isMyItem } from "@/lib/myHojreh";

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = () => ITEMS.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  if (isMyItem(id)) return { title: "ساخته‌ی شما" };
  const item = findItem(id);
  return item ? { title: item.name, description: item.description } : {};
}

export default async function ItemPage({ params }: Props) {
  const { id } = await params;
  // The server cannot know whether it exists.
  if (isMyItem(id)) return <OwnItemView id={id} items={ITEMS} />;
  const item = findItem(id);
  const maker = item && findMaker(item.makerId);
  if (!item || !maker) notFound();
  return <ItemView item={item} maker={maker} items={ITEMS} />;
}
