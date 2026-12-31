"use client";

import { ItemView } from "@/components/ItemView/ItemView";
import { NotFoundMessage } from "@/components/NotFoundMessage/NotFoundMessage";
import { Opening } from "@/components/Opening/Opening";
import type { Item } from "@/lib/item";
import { myMaker } from "@/lib/myHojreh";
import { useAllItems, useMyHojreh } from "@/lib/useMyHojreh";

/** The page of a ساخته that only this browser knows. */
export function OwnItemView({ id, items }: { id: string; items: readonly Item[] }) {
  const mine = useMyHojreh();
  const all = useAllItems(items);
  if (!mine) return <Opening />;
  const item = all.find((each) => each.id === id);
  const maker = myMaker(mine);
  if (!item || !maker) return <NotFoundMessage />;
  return <ItemView item={item} maker={maker} items={all} />;
}
