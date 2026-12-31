"use client";

import { useSyncExternalStore } from "react";
import { ganjeh } from "./ganjeh";
import type { Item } from "./item";
import { useAllItems } from "./useMyHojreh";

/** The ids in گنجه‌ی من. On the server, and until the page is running, nobody knows them: `undefined`. */
export const useGanjeh = () =>
  useSyncExternalStore<readonly string[] | undefined>(ganjeh.subscribe, ganjeh.ids, () => undefined);

/** The saved ساخته‌ها that still exist, the last one first. */
export function useSavedItems(items: readonly Item[]) {
  const all = useAllItems(items);
  return useGanjeh()?.flatMap((id) => all.find((item) => item.id === id) ?? []);
}
