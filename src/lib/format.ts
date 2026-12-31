const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

/** Makes ۱۲ and ١٢ into 12, and drops what people and other apps put between digits, also what nobody can see. */
export const plainDigits = (text: string) =>
  text
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[\s\u200b-\u200f\u202a-\u202e\u2066-\u2069,٬،()]/g, "");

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

/** A phone number in readable groups: ۰۹۰۰ ۰۰۰ ۰۰۱. */
export const formatPhone = (phone: string) =>
  toPersianDigits(phone.replace(/^(\d{4})(\d{3})(\d+)$/, "$1 $2 $3"));

/** A score out of 5: ۴٫۸ از ۵. */
export const formatScore = (score: number) =>
  `${toPersianDigits(score.toFixed(1)).replace(".", "٫")} از ۵`;
