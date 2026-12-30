import { describe, expect, it } from "vitest";
import { formatBaha, toPersianDigits } from "./format";

describe("toPersianDigits", () => {
  it("writes every digit in Persian", () => {
    expect(toPersianDigits(1234567890)).toBe("۱۲۳۴۵۶۷۸۹۰");
  });
  it("leaves other characters alone", () => {
    expect(toPersianDigits("360px تا ۴۰")).toBe("۳۶۰px تا ۴۰");
  });
});

describe("formatBaha", () => {
  it("shows a بها in thousands of toman", () => {
    expect(formatBaha(480)).toBe("۴۸۰ هزار تومان");
  });
  it("switches to million once the number is that large", () => {
    expect(formatBaha(1000)).toBe("۱ میلیون تومان");
    expect(formatBaha(1250)).toBe("۱ میلیون و ۲۵۰ هزار تومان");
    expect(formatBaha(12000)).toBe("۱۲ میلیون تومان");
  });
  it("rounds a بها that is not whole", () => {
    expect(formatBaha(1000.1)).toBe("۱ میلیون تومان");
    expect(formatBaha(479.6)).toBe("۴۸۰ هزار تومان");
  });
  it.each([undefined, null, 0, -5, Number.NaN])("says بها با گفت‌وگو when there is none (%s)", (value) => {
    expect(formatBaha(value)).toBe("بها با گفت‌وگو");
  });
});
