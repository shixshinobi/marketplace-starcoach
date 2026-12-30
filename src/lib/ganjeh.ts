const KEY = "ganjeh";
type Storage = { getItem(key: string): string | null; setItem(key: string, value: string): void };

/** گنجه‌ی من: the ids of the saved ساخته‌ها, the last one first. Only this file touches the browser's storage. */
export function createGanjeh(storage: () => Storage) {
  const listeners = new Set<() => void>();
  let list: readonly string[] | undefined;

  function read(): readonly string[] {
    try {
      const saved: unknown = JSON.parse(storage().getItem(KEY) ?? "[]");
      const isList = Array.isArray(saved) && saved.every((id) => typeof id === "string");
      return isList ? saved : [];
    } catch {
      return [];
    }
  }

  const tell = () => listeners.forEach((listener) => listener());

  function onOtherTab({ key }: StorageEvent) {
    if (key !== KEY) return;
    list = undefined;
    tell();
  }

  const ganjeh = {
    ids: () => (list ??= read()),

    toggle(id: string) {
      const ids = ganjeh.ids();
      list = ids.includes(id) ? ids.filter((saved) => saved !== id) : [id, ...ids];
      try {
        storage().setItem(KEY, JSON.stringify(list));
      } catch {
        // Saving is not allowed here; the list lives as long as this page.
      }
      tell();
    },

    subscribe(listener: () => void) {
      if (listeners.size === 0) window.addEventListener("storage", onOtherTab);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) window.removeEventListener("storage", onOtherTab);
      };
    },
  };
  return ganjeh;
}

export const ganjeh = createGanjeh(() => window.localStorage);
