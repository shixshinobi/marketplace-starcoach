import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPatternController, type PatternState } from "./patternController";

let seen: string[];
const setup = (reduceMotion = false) => {
  const controller = createPatternController("bazaar", {
    onChange: ({ phase, section }: PatternState) => seen.push(`${phase}:${section}`),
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
    const pattern = setup();
    pattern.leave("messages");
    vi.advanceTimersByTime(40);
    pattern.arrive("messages");
    vi.advanceTimersByTime(2000);
    expect(seen).toEqual(["leaving:bazaar", "returning:messages", "settled:messages"]);
  });

  it("is settled within a second", () => {
    const pattern = setup();
    pattern.leave("messages");
    pattern.arrive("messages");
    vi.advanceTimersByTime(999);
    expect(seen.at(-1)).toBe("settled:messages");
  });
});

describe("moving to a slow page", () => {
  it("does not call it slow before 300 ms", () => {
    const pattern = setup();
    pattern.leave("messages");
    vi.advanceTimersByTime(299);
    expect(seen).toEqual(["leaving:bazaar"]);
  });

  it("waits until the page arrives, then returns", () => {
    const pattern = setup();
    pattern.leave("messages");
    vi.advanceTimersByTime(1500);
    expect(seen.at(-1)).toBe("waiting:bazaar");
    pattern.arrive("messages");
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
    const pattern = setup();
    pattern.leave("hojreh");
    vi.advanceTimersByTime(120);
    pattern.arrive("hojreh");
    pattern.leave("bazaar");
    vi.advanceTimersByTime(120);
    pattern.leave("messages");
    pattern.arrive("bazaar");
    vi.advanceTimersByTime(100);
    pattern.arrive("messages");
    vi.advanceTimersByTime(1500);
    expect(seen.at(-1)).toBe("settled:messages");
    expect(seen).not.toContain("returning:bazaar");
    expect(seen).not.toContain("returning:hojreh");
  });

  it("turns around while the pattern is on their way back", () => {
    const pattern = setup();
    pattern.leave("messages");
    pattern.arrive("messages");
    vi.advanceTimersByTime(450);
    expect(seen.at(-1)).toBe("returning:messages");
    pattern.leave("hojreh");
    expect(seen.at(-1)).toBe("leaving:messages");
    pattern.arrive("hojreh");
    vi.advanceTimersByTime(1500);
    expect(seen.at(-1)).toBe("settled:hojreh");
  });

  it("comes back when the user returns to the section they never left", () => {
    const pattern = setup();
    pattern.leave("messages");
    vi.advanceTimersByTime(100);
    pattern.leave("bazaar");
    pattern.arrive("bazaar");
    vi.advanceTimersByTime(1500);
    expect(seen.at(-1)).toBe("settled:bazaar");
  });
});

it("still moves when a page arrives without notice, as with the browser's back button", () => {
  const pattern = setup();
  pattern.arrive("messages");
  vi.advanceTimersByTime(1500);
  expect(seen).toEqual(["leaving:bazaar", "returning:messages", "settled:messages"]);
});

it("does not move for another page of the same section", () => {
  const pattern = setup();
  pattern.leave("bazaar");
  pattern.arrive("bazaar");
  vi.advanceTimersByTime(1500);
  expect(seen).toEqual([]);
});

describe("with reduced motion", () => {
  it("changes the arrangement at once", () => {
    const pattern = setup(true);
    pattern.leave("messages");
    pattern.arrive("messages");
    expect(seen).toEqual(["settled:messages"]);
  });

  it("still says when a page is slow", () => {
    const pattern = setup(true);
    pattern.leave("messages");
    vi.advanceTimersByTime(400);
    expect(seen).toEqual(["waiting:bazaar"]);
    pattern.arrive("messages");
    expect(seen).toEqual(["waiting:bazaar", "settled:messages"]);
  });
});

describe("jumping, for pages inside a section", () => {
  it("changes the arrangement at once", () => {
    const pattern = setup();
    pattern.jump("messages");
    vi.advanceTimersByTime(2000);
    expect(seen).toEqual(["settled:messages"]);
  });

  it("says nothing when nothing changes", () => {
    const pattern = setup();
    pattern.jump("bazaar");
    vi.advanceTimersByTime(2000);
    expect(seen).toEqual([]);
  });

  it.each([
    ["leaving", 100],
    ["waiting", 1000],
  ])("ends a motion that is still %s, and nothing of it comes later", (phase, ms) => {
    const pattern = setup();
    pattern.leave("messages");
    vi.advanceTimersByTime(ms);
    expect(seen.at(-1)).toBe(`${phase}:bazaar`);
    pattern.jump("bazaar");
    const said = [...seen];
    expect(said.at(-1)).toBe("settled:bazaar");
    vi.advanceTimersByTime(3000);
    expect(seen).toEqual(said);
  });

  it("can move again afterwards", () => {
    const pattern = setup();
    pattern.jump("messages");
    pattern.leave("hojreh");
    pattern.arrive("hojreh");
    vi.advanceTimersByTime(2000);
    expect(seen.at(-1)).toBe("settled:hojreh");
  });
});

it("goes quiet once disposed", () => {
  const pattern = setup();
  pattern.leave("messages");
  pattern.dispose();
  vi.advanceTimersByTime(2000);
  expect(seen).toEqual(["leaving:bazaar"]);
});
