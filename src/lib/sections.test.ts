import { expect, it } from "vitest";
import { isMainPage, sectionOf } from "./sections";

it.each([
  ["/", "bazaar"],
  ["/items/jug", "bazaar"],
  ["/messages", "messages"],
  ["/messages/12", "messages"],
  ["/my-hojreh", "hojreh"],
  ["/my-hojreh-old", "bazaar"],
])("%s belongs to %s", (pathname, section) => {
  expect(sectionOf(pathname)).toBe(section);
});

it("tells the three main pages from the pages inside them", () => {
  expect(["/", "/messages", "/my-hojreh"].every(isMainPage)).toBe(true);
  expect(["/items/jug", "/messages/12", "/ganjeh"].some(isMainPage)).toBe(false);
});
