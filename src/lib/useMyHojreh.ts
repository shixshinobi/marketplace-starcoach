"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Item } from "./item";
import { type MyHojreh, myHojreh, myItems } from "./myHojreh";

/** What the سازنده of this browser has. On the server, and until the page is running, nobody knows: `undefined`. */
export const useMyHojreh = () =>
  useSyncExternalStore<MyHojreh | undefined>(myHojreh.subscribe, myHojreh.get, () => undefined);

/** Whether it will still be there when the page is opened again. */
export const useIsKept = () =>
  useSyncExternalStore(myHojreh.subscribe, myHojreh.isKept, () => true);

/** The ساخته‌ها of the bazaar together with those put in this browser. */
export function useAllItems(items: readonly Item[]): readonly Item[] {
  const mine = useMyHojreh();
  return useMemo(() => (mine?.works.length ? [...items, ...myItems(mine)] : items), [items, mine]);
}
