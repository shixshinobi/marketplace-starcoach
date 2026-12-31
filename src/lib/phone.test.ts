import { expect, it } from "vitest";
import { isSamplePhone, readPhone, SAMPLE_PHONE } from "./phone";

it.each([
  ["09123456789", "09123456789"],
  ["۰۹۱۲ ۳۴۵ ۶۷۸۹", "09123456789"],
  ["+98 912-345-6789", "09123456789"],
  ["0098 912 345 6789", "09123456789"],
  ["۰۹۰۰ ۰۰۰ ۰۰۰", "0900000000"],
  // As other apps copy it, with marks that nobody can see.
  ["\u202a+98 912 345 6789\u202c", "09123456789"],
  ["\u2066۰۹۱۲۳۴۵۶۷۸۹\u2069", "09123456789"],
])("reads %s", (text, value) => expect(readPhone(text)).toEqual({ value }));

it.each(["", "09123456", "0912345678", "02112345678", "سلام"])("does not take «%s»", (text) => {
  expect(readPhone(text)).toEqual({ error: expect.stringContaining("یازده رقم") });
});

it("tells the made-up numbers from those that can ring", () => {
  expect(isSamplePhone(SAMPLE_PHONE)).toBe(true);
  expect(isSamplePhone("0900000004")).toBe(true);
  expect(isSamplePhone("09123456789")).toBe(false);
});
