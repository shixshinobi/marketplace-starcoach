import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HojrehView } from "@/components/HojrehView/HojrehView";
import { OwnHojrehView } from "@/components/OwnHojrehView/OwnHojrehView";
import { ITEMS } from "@/data/items";
import { findMaker, MAKERS } from "@/data/makers";
import { MINE } from "@/lib/myHojreh";

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = () => [...MAKERS.map(({ id }) => ({ id })), { id: MINE }];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  if (id === MINE) return { title: "حجره‌ی شما" };
  const maker = findMaker(id);
  return maker ? { title: `حجره‌ی ${maker.name}`, description: maker.tagline } : {};
}

export default async function HojrehPage({ params }: Props) {
  const { id } = await params;
  if (id === MINE) return <OwnHojrehView />;
  const maker = findMaker(id);
  if (!maker) notFound();
  return <HojrehView maker={maker} items={ITEMS} />;
}
