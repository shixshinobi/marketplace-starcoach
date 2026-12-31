type BrowserStorage = Pick<Storage, "getItem" | "setItem">;

/**
 * One value kept in the browser, shared by every open tab. It is read again at each look, as
 * another tab may have changed it; the same content gives the same value.
 */
export function createStored<T>(
  key: string,
  /** Turns whatever was saved, or `null`, into a sound value. */
  parse: (saved: unknown) => T,
  storage: () => BrowserStorage,
) {
  const listeners = new Set<() => void>();
  let value = parse(null);
  /** What `value` was read from; `undefined` before the first look. */
  let source: string | null | undefined;
  let isKept = true;

  const tell = () => listeners.forEach((listener) => listener());

  function onOtherTab(event: StorageEvent) {
    if (event.key === key) tell();
  }

  function get(): T {
    try {
      const saved = storage().getItem(key);
      if (saved !== source) {
        source = saved;
        value = parse(fromJson(saved));
      }
    } catch {
      // Reading is not allowed here; what this page itself has saved is all there is.
    }
    return value;
  }

  return {
    get,

    /** Whether the last change will still be there when the page is opened again. */
    isKept: () => isKept,

    update(change: (now: T) => T) {
      const before = get();
      const after = change(before);
      if (after === before) return;
      value = after;
      const text = JSON.stringify(after);
      try {
        storage().setItem(key, text);
        source = text;
        isKept = true;
      } catch {
        // Not allowed, or no room: the value lives as long as this page.
        isKept = false;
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
}

function fromJson(text: string | null): unknown {
  try {
    return JSON.parse(text ?? "null");
  } catch {
    return null;
  }
}
