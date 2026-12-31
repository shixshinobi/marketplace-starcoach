import { expect, it, vi } from "vitest";
import { createStored } from "./stored";

const read = (saved: unknown) => (typeof saved === "number" ? saved : 0);

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: vi.fn((key: string, value: string) => void values.set(key, value)),
  };
}

it("says that what it holds is kept, once it is written", () => {
  const storage = memoryStorage();
  const count = createStored("count", read, () => storage);
  count.update((now) => now + 1);
  expect(count.isKept()).toBe(true);
  expect(storage.getItem("count")).toBe("1");
});

it("says when the browser has no room, goes on in memory, and is kept again once there is room", () => {
  const storage = memoryStorage();
  const count = createStored("count", read, () => storage);
  storage.setItem.mockImplementationOnce(() => {
    throw new DOMException("full", "QuotaExceededError");
  });
  count.update((now) => now + 1);
  expect(count.isKept()).toBe(false);
  expect(count.get()).toBe(1);
  count.update((now) => now + 1);
  expect(count.isKept()).toBe(true);
  expect(storage.getItem("count")).toBe("2");
});

it("changes what another tab has just written, not what it read before", () => {
  const storage = memoryStorage();
  const count = createStored("count", read, () => storage);
  expect(count.get()).toBe(0);
  storage.setItem("count", "10");
  count.update((now) => now + 1);
  expect(count.get()).toBe(11);
});

it("writes nothing and tells nobody when nothing changed", () => {
  const storage = memoryStorage();
  const count = createStored("count", read, () => storage);
  const listener = vi.fn();
  count.subscribe(listener);
  count.update((now) => now);
  expect(storage.setItem).not.toHaveBeenCalled();
  expect(listener).not.toHaveBeenCalled();
});

it("does not lose what had no room when another tab makes room, and keeps it then", () => {
  const storage = memoryStorage();
  const words = createStored("words", (saved) => (Array.isArray(saved) ? (saved as string[]) : []), () => storage);
  storage.setItem("words", '["old","older"]');
  storage.setItem.mockImplementationOnce(() => {
    throw new DOMException("full", "QuotaExceededError");
  });
  words.subscribe(() => {});
  words.update((now) => [...now, "new"]);
  expect(words.isKept()).toBe(false);
  storage.setItem("words", '["older"]');
  window.dispatchEvent(new StorageEvent("storage", { key: "words" }));
  expect(words.get()).toEqual(["older", "new"]);
  expect(words.isKept()).toBe(true);
  expect(storage.getItem("words")).toBe('["older","new"]');
});
