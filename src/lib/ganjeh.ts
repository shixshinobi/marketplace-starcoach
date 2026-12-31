const KEY = "ganjeh";
type Storage = { getItem(key: string): string | null; setItem(key: string, value: string): void };

function parse(saved: string | null): readonly string[] {
  try {
    const list: unknown = JSON.parse(saved ?? "[]");
    return Array.isArray(list) && list.every((id) => typeof id === "string") ? list : [];
  } catch {
    return [];
  }
}

/** گنجه‌ی من: the ids of the saved ساخته‌ها, the last one first. Only this file touches the browser's storage. */
export function createGanjeh(storage: () => Storage) {
  const listeners = new Set<() => void>();
  let list: readonly string[] = [];
  /** What `list` was read from; `undefined` before the first look. */
  let source: string | null | undefined;

  const tell = () => listeners.forEach((listener) => listener());

  function onOtherTab({ key }: StorageEvent) {
    if (key !== KEY) return;
    tell();
  }

  const ganjeh = {
    /** Looks again each time, as another tab may have changed it; the same content gives the same list. */
    ids(): readonly string[] {
      try {
        const saved = storage().getItem(KEY);
        if (saved !== source) {
          source = saved;
          list = parse(saved);
        }
      } catch {
        // Reading is not allowed here; what this page itself has saved is all there is.
      }
      return list;
    },

    toggle(id: string) {
      const ids = ganjeh.ids();
      list = ids.includes(id) ? ids.filter((saved) => saved !== id) : [id, ...ids];
      const text = JSON.stringify(list);
      try {
        storage().setItem(KEY, text);
        source = text;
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
