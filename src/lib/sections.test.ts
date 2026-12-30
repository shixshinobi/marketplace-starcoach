import { expect, it } from "vitest";
import { sectionOf } from "./sections";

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
