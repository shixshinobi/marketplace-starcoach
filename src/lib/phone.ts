import { plainDigits } from "./format";
import type { Reading } from "./itemForm";

/** One digit short, so that nobody's phone rings. */
export const SAMPLE_PHONE = "0900000000";
/** True for the numbers of the made-up سازنده‌ها too. */
export const isSamplePhone = (phone: string) => /^090000000\d$/.test(phone);
export const isPhone = (phone: string) => /^09\d{9}$/.test(phone) || isSamplePhone(phone);

export function readPhone(text: string): Reading<string> {
  const value = plainDigits(text)
    .replaceAll("-", "")
    .replace(/^(\+|00)98/, "0");
  if (isPhone(value)) return { value };
  return { error: "شماره‌ی همراه با ۰۹ آغاز می‌شود و یازده رقم دارد." };
}
