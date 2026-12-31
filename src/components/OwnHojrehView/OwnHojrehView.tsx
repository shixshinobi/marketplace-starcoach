"use client";

import { HojrehView } from "@/components/HojrehView/HojrehView";
import { NotFoundMessage } from "@/components/NotFoundMessage/NotFoundMessage";
import { Opening } from "@/components/Opening/Opening";
import { myItems, myMaker } from "@/lib/myHojreh";
import { useMyHojreh } from "@/lib/useMyHojreh";

/** The حجره of the سازنده of this browser, as a خریدار sees it. It opens with the first ساخته. */
export function OwnHojrehView() {
  const mine = useMyHojreh();
  if (!mine) return <Opening />;
  const maker = myMaker(mine);
  const items = myItems(mine);
  if (!maker || items.length === 0) return <NotFoundMessage />;
  return <HojrehView maker={maker} items={items} />;
}
