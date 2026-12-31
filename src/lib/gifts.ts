import { type Item, newestFirst } from "./item";

export const RECIPIENTS = [
  { id: "mother", label: "مادر" },
  { id: "father", label: "پدر" },
  { id: "spouse", label: "همسر" },
  { id: "friend", label: "دوست" },
  { id: "colleague", label: "همکار" },
] as const;
export type RecipientId = (typeof RECIPIENTS)[number]["id"];

export const LIMITS = [
  { id: "300", label: "تا ۳۰۰ هزار تومان", baha: 300 },
  { id: "700", label: "تا ۷۰۰ هزار تومان", baha: 700 },
  { id: "any", label: "هر بهایی", baha: undefined },
] as const;
export type LimitId = (typeof LIMITS)[number]["id"];

/** How far the خریدار has come in finding a پیشکش. */
export type GiftAnswers =
  | { step: "start" }
  | { step: "who" }
  | { step: "max"; who: RecipientId }
  | { step: "found"; who: RecipientId; max: LimitId; page: number };

const PAGE = 3;

/** Three پیشکش‌ها at a time, and whether there are more after them. A page past the end starts again at the first. */
export function findGifts(
  items: readonly Item[],
  { who, max, page: asked }: { who: RecipientId; max: LimitId; page: number },
) {
  const limit = LIMITS.find(({ id }) => id === max)?.baha;
  const suitable = newestFirst(items).filter(
    (item) =>
      item.gift?.suits.includes(who) &&
      (limit === undefined || (item.baha !== undefined && item.baha <= limit)),
  );
  const page = (asked - 1) * PAGE < suitable.length ? asked : 1;
  return {
    page,
    shown: suitable.slice((page - 1) * PAGE, page * PAGE),
    hasMore: suitable.length > page * PAGE,
  };
}

/** Reads the answers from the address, up to the last one it understands. */
export function readGiftAnswers(params: URLSearchParams): GiftAnswers {
  const who = RECIPIENTS.find(({ id }) => id === params.get("for"))?.id;
  if (!who) return { step: params.get("gift") === "who" ? "who" : "start" };
  const max = LIMITS.find(({ id }) => id === params.get("max"))?.id;
  if (!max) return { step: "max", who };
  const page = Number(params.get("page"));
  return { step: "found", who, max, page: Number.isInteger(page) && page > 0 ? page : 1 };
}

export function giftUrl(answers: GiftAnswers): string {
  if (answers.step === "start") return "/";
  if (answers.step === "who") return "/?gift=who";
  const params = new URLSearchParams({ for: answers.who });
  if (answers.step === "found") {
    params.set("max", answers.max);
    if (answers.page > 1) params.set("page", String(answers.page));
  }
  return `/?${params}`;
}
