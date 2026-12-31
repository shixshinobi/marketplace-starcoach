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
  /** The changes there was no room for. They live as long as this page, and wait for room. */
  let unkept: ((now: T) => T)[] = [];

  const tell = () => listeners.forEach((listener) => listener());

  function onOtherTab(event: StorageEvent) {
    if (event.key !== key) return;
    // What that tab took away may have made room.
    if (unkept.length > 0) write(get());
    tell();
  }

  function get(): T {
    try {
      const saved = storage().getItem(key);
      if (saved !== source) {
        source = saved;
        value = unkept.reduce((now, change) => change(now), parse(fromJson(saved)));
      }
    } catch {
      // Reading is not allowed here; what this page itself has saved is all there is.
    }
    return value;
  }

  function write(next: T) {
    const text = JSON.stringify(next);
    try {
      storage().setItem(key, text);
      source = text;
      unkept = [];
      return true;
    } catch {
      return false;
    }
  }

  return {
    get,

    /** Whether the last change will still be there when the page is opened again. */
    isKept: () => unkept.length === 0,

    /** `change` may run again on what another tab has written, so it must not depend on anything else. */
    update(change: (now: T) => T) {
      const before = get();
      const after = change(before);
      if (after === before) return;
      value = after;
      if (!write(after)) unkept.push(change);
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
