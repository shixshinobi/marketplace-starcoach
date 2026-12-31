import { expect, it, vi } from "vitest";
import { createGanjeh } from "./ganjeh";

function memoryStorage(start?: string) {
  const values = new Map(start === undefined ? [] : [["ganjeh", start]]);
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  };
}

it("puts the last saved ساخته first, and takes it out on a second press", () => {
  const storage = memoryStorage();
  const ganjeh = createGanjeh(() => storage);
  ganjeh.toggle("jug");
  ganjeh.toggle("ring");
  expect(ganjeh.ids()).toEqual(["ring", "jug"]);
  ganjeh.toggle("jug");
  expect(ganjeh.ids()).toEqual(["ring"]);
});

it("is still there when the page is opened again", () => {
  const storage = memoryStorage();
  createGanjeh(() => storage).toggle("jug");
  expect(createGanjeh(() => storage).ids()).toEqual(["jug"]);
});

it("tells its listeners, until they stop listening", () => {
  const storage = memoryStorage();
  const ganjeh = createGanjeh(() => storage);
  const listener = vi.fn();
  const stop = ganjeh.subscribe(listener);
  ganjeh.toggle("jug");
  expect(listener).toHaveBeenCalledOnce();
  stop();
  ganjeh.toggle("jug");
  expect(listener).toHaveBeenCalledOnce();
});

it("gives the same list until it changes, as React needs", () => {
  const storage = memoryStorage('["jug"]');
  const ganjeh = createGanjeh(() => storage);
  expect(ganjeh.ids()).toBe(ganjeh.ids());
});

it("keeps working for this visit when the browser does not allow saving", () => {
  const forbidden = () => {
    throw new DOMException("denied", "SecurityError");
  };
  for (const storage of [forbidden, () => ({ getItem: () => null, setItem: forbidden })]) {
    const ganjeh = createGanjeh(storage);
    ganjeh.toggle("jug");
    expect(ganjeh.ids()).toEqual(["jug"]);
  }
});

it.each(["not json", '{"a":1}', "[1,null]", "null"])("starts empty from broken data (%s)", (broken) => {
  expect(createGanjeh(() => memoryStorage(broken)).ids()).toEqual([]);
});

it("follows a change made in another tab", () => {
  const storage = memoryStorage();
  const ganjeh = createGanjeh(() => storage);
  const listener = vi.fn();
  ganjeh.subscribe(listener);
  storage.setItem("ganjeh", '["ring"]');
  window.dispatchEvent(new StorageEvent("storage", { key: "ganjeh" }));
  expect(listener).toHaveBeenCalledOnce();
  expect(ganjeh.ids()).toEqual(["ring"]);
});

it("never works from an old list, even when nobody was listening while another tab changed it", () => {
  const storage = memoryStorage();
  const ganjeh = createGanjeh(() => storage);
  ganjeh.subscribe(() => {})();
  expect(ganjeh.ids()).toEqual([]);
  storage.setItem("ganjeh", '["gaz"]');
  expect(ganjeh.ids()).toEqual(["gaz"]);
  storage.setItem("ganjeh", '["gaz","jug"]');
  ganjeh.toggle("sohan");
  expect(storage.getItem("ganjeh")).toBe('["sohan","gaz","jug"]');
});
