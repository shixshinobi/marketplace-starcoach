"use client";

import { useSyncExternalStore } from "react";
import { ganjeh } from "./ganjeh";
import type { Item } from "./item";

/** The ids in گنجه‌ی من. On the server, and until the page is running, nobody knows them: `undefined`. */
export const useGanjeh = () =>
  useSyncExternalStore<readonly string[] | undefined>(ganjeh.subscribe, ganjeh.ids, () => undefined);

/** The saved ساخته‌ها that still exist, the last one first. */
export const useSavedItems = (items: readonly Item[]) =>
  useGanjeh()?.flatMap((id) => items.find((item) => item.id === id) ?? []);
