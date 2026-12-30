import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createTileController, type TileState } from "./tileController";

let seen: string[];
const setup = (reduceMotion = false) => {
  const controller = createTileController("bazaar", {
    onChange: ({ phase, section }: TileState) => seen.push(`${phase}:${section}`),
    prefersReducedMotion: () => reduceMotion,
  });
  return controller;
};

beforeEach(() => {
  seen = [];
  vi.useFakeTimers();
});
afterEach(() => vi.useRealTimers());

describe("moving to a page that is ready", () => {
  it("leaves in the old arrangement, returns in the new one, never waits", () => {
    const tiles = setup();
    tiles.leave("messages");
    vi.advanceTimersByTime(40);
    tiles.arrive("messages");
    vi.advanceTimersByTime(2000);
    expect(seen).toEqual(["leaving:bazaar", "returning:messages", "settled:messages"]);
  });

  it("is settled within a second", () => {
    const tiles = setup();
    tiles.leave("messages");
    tiles.arrive("messages");
    vi.advanceTimersByTime(999);
    expect(seen.at(-1)).toBe("settled:messages");
  });
});

describe("moving to a slow page", () => {
  it("does not call it slow before 300 ms", () => {
    const tiles = setup();
    tiles.leave("messages");
    vi.advanceTimersByTime(299);
    expect(seen).toEqual(["leaving:bazaar"]);
  });

  it("waits until the page arrives, then returns", () => {
    const tiles = setup();
    tiles.leave("messages");
    vi.advanceTimersByTime(1500);
    expect(seen.at(-1)).toBe("waiting:bazaar");
    tiles.arrive("messages");
    vi.advanceTimersByTime(1000);
    expect(seen).toEqual([
      "leaving:bazaar",
      "waiting:bazaar",
      "returning:messages",
      "settled:messages",
    ]);
  });
});

describe("changing one's mind", () => {
  it("ends in the last chosen section after three quick choices", () => {
    const tiles = setup();
    tiles.leave("hojreh");
    vi.advanceTimersByTime(120);
    tiles.arrive("hojreh");
    tiles.leave("bazaar");
    vi.advanceTimersByTime(120);
    tiles.leave("messages");
    tiles.arrive("bazaar");
    vi.advanceTimersByTime(100);
    tiles.arrive("messages");
    vi.advanceTimersByTime(1500);
    expect(seen.at(-1)).toBe("settled:messages");
    expect(seen).not.toContain("returning:bazaar");
    expect(seen).not.toContain("returning:hojreh");
  });

  it("turns around while the tiles are on their way back", () => {
    const tiles = setup();
    tiles.leave("messages");
    tiles.arrive("messages");
    vi.advanceTimersByTime(450);
    expect(seen.at(-1)).toBe("returning:messages");
    tiles.leave("hojreh");
    expect(seen.at(-1)).toBe("leaving:messages");
    tiles.arrive("hojreh");
    vi.advanceTimersByTime(1500);
    expect(seen.at(-1)).toBe("settled:hojreh");
  });

  it("comes back when the user returns to the section they never left", () => {
    const tiles = setup();
    tiles.leave("messages");
    vi.advanceTimersByTime(100);
    tiles.leave("bazaar");
    tiles.arrive("bazaar");
    vi.advanceTimersByTime(1500);
    expect(seen.at(-1)).toBe("settled:bazaar");
  });
});

it("still moves when a page arrives without notice, as with the browser's back button", () => {
  const tiles = setup();
  tiles.arrive("messages");
  vi.advanceTimersByTime(1500);
  expect(seen).toEqual(["leaving:bazaar", "returning:messages", "settled:messages"]);
});

it("does not move for another page of the same section", () => {
  const tiles = setup();
  tiles.leave("bazaar");
  tiles.arrive("bazaar");
  vi.advanceTimersByTime(1500);
  expect(seen).toEqual([]);
});

describe("with reduced motion", () => {
  it("changes the arrangement at once", () => {
    const tiles = setup(true);
    tiles.leave("messages");
    tiles.arrive("messages");
    expect(seen).toEqual(["settled:messages"]);
  });

  it("still says when a page is slow", () => {
    const tiles = setup(true);
    tiles.leave("messages");
    vi.advanceTimersByTime(400);
    expect(seen).toEqual(["waiting:bazaar"]);
    tiles.arrive("messages");
    expect(seen).toEqual(["waiting:bazaar", "settled:messages"]);
  });
});

describe("jumping, for pages inside a section", () => {
  it("changes the arrangement at once", () => {
    const tiles = setup();
    tiles.jump("messages");
    vi.advanceTimersByTime(2000);
    expect(seen).toEqual(["settled:messages"]);
  });

  it("says nothing when nothing changes", () => {
    const tiles = setup();
    tiles.jump("bazaar");
    vi.advanceTimersByTime(2000);
    expect(seen).toEqual([]);
  });

  it.each([
    ["leaving", 100],
    ["waiting", 1000],
  ])("ends a motion that is still %s, and nothing of it comes later", (phase, ms) => {
    const tiles = setup();
    tiles.leave("messages");
    vi.advanceTimersByTime(ms);
    expect(seen.at(-1)).toBe(`${phase}:bazaar`);
    tiles.jump("bazaar");
    const said = [...seen];
    expect(said.at(-1)).toBe("settled:bazaar");
    vi.advanceTimersByTime(3000);
    expect(seen).toEqual(said);
  });

  it("can move again afterwards", () => {
    const tiles = setup();
    tiles.jump("messages");
    tiles.leave("hojreh");
    tiles.arrive("hojreh");
    vi.advanceTimersByTime(2000);
    expect(seen.at(-1)).toBe("settled:hojreh");
  });
});

it("goes quiet once disposed", () => {
  const tiles = setup();
  tiles.leave("messages");
  tiles.dispose();
  vi.advanceTimersByTime(2000);
  expect(seen).toEqual(["leaving:bazaar"]);
});
