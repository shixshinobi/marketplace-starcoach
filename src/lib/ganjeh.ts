import { createStored } from "./stored";

const parse = (saved: unknown): readonly string[] =>
  Array.isArray(saved) && saved.every((id) => typeof id === "string") ? saved : [];

/** گنجه‌ی من: the ids of the saved ساخته‌ها, the last one first. */
export function createGanjeh(storage: () => Pick<Storage, "getItem" | "setItem">) {
  const stored = createStored("ganjeh", parse, storage);
  return {
    ids: stored.get,
    subscribe: stored.subscribe,
    toggle: (id: string) =>
      stored.update((ids) => (ids.includes(id) ? ids.filter((saved) => saved !== id) : [id, ...ids])),
  };
}

export const ganjeh = createGanjeh(() => window.localStorage);
