const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

/** `baha` is in thousands of toman, the way makers write it. */
export function formatBaha(baha?: number | null): string {
  const whole = Math.round(baha ?? 0);
  if (!(whole > 0)) return "بها با گفت‌وگو";
  const millions = Math.floor(whole / 1000);
  const thousands = whole % 1000;
  const parts = [
    millions > 0 && `${toPersianDigits(millions)} میلیون`,
    thousands > 0 && `${toPersianDigits(thousands)} هزار`,
  ].filter(Boolean);
  return `${parts.join(" و ")} تومان`;
}
