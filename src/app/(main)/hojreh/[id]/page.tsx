import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HojrehView } from "@/components/HojrehView/HojrehView";
import { ITEMS } from "@/data/items";
import { findMaker, MAKERS } from "@/data/makers";

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = () => MAKERS.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const maker = findMaker((await params).id);
  return maker ? { title: `حجره‌ی ${maker.name}`, description: maker.tagline } : {};
}

export default async function HojrehPage({ params }: Props) {
  const maker = findMaker((await params).id);
  if (!maker) notFound();
  return <HojrehView maker={maker} items={ITEMS} />;
}
