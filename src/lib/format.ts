const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

/** `baha` is in thousands of toman, the way makers write it. */
export function formatBaha(baha?: number | null): string {
  if (!baha) return "بها با گفت‌وگو";
  const millions = Math.floor(baha / 1000);
  const thousands = baha % 1000;
  const parts = [
    millions > 0 && `${toPersianDigits(millions)} میلیون`,
    thousands > 0 && `${toPersianDigits(thousands)} هزار`,
  ].filter(Boolean);
  return `${parts.join(" و ")} تومان`;
}
