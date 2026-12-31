import { CATEGORIES, type CategoryId } from "./categories";
import type { Readiness } from "./item";

/** What a سازنده has said so far about one ساخته. */
export type Answers = {
  photo?: string;
  photoSet?: string;
  name?: string;
  category?: CategoryId;
  /** In thousands of toman, or بها با گفت‌وگو. */
  baha?: number | "talk";
  readiness?: Readiness;
  makingDays?: number;
  shipping?: "iran" | "city";
  ingredients?: string;
  keepsFor?: string;
  description?: string;
};

const STEPS = [
  "photo",
  "name",
  "category",
  "baha",
  "readiness",
  "days",
  "shipping",
  "food",
  "maker",
] as const;
export type Step = (typeof STEPS)[number];

const MAX_BAHA = 1_000_000;
const MAX_DAYS = 365;

const isWhole = (value: unknown, max: number) =>
  Number.isInteger(value) && (value as number) >= 1 && (value as number) <= max;
const isText = (value: unknown) => typeof value === "string" && value.trim() !== "";

/** Whether this ساخته has such a question at all. */
function isAsked(step: Step, { category, readiness }: Answers, hasMaker: boolean): boolean {
  if (step === "food") return category === "food";
  if (step === "days") return readiness === "made-to-order";
  if (step === "maker") return !hasMaker;
  return true;
}

function isAnswered(step: Step, answers: Answers, hasMaker: boolean): boolean {
  switch (step) {
    case "photo":
      return isText(answers.photo);
    case "name":
      return isText(answers.name);
    case "category":
      return CATEGORIES.some(({ id }) => id === answers.category);
    case "baha":
      return answers.baha === "talk" || isWhole(answers.baha, MAX_BAHA);
    case "readiness":
      return answers.readiness === "ready" || answers.readiness === "made-to-order";
    case "days":
      return isWhole(answers.makingDays, MAX_DAYS);
    case "shipping":
      return answers.shipping === "iran" || answers.shipping === "city";
    case "food":
      return isText(answers.ingredients) && isText(answers.keepsFor);
    case "maker":
      return hasMaker;
  }
}

/** The one rule of the form: next is the first question without a sound answer, and then the preview. */
export const nextStep = (answers: Answers, hasMaker: boolean): Step | "preview" =>
  STEPS.find((step) => isAsked(step, answers, hasMaker) && !isAnswered(step, answers, hasMaker)) ??
  "preview";

/** What to show for the question in the address: that one if its turn has come, or else the next. */
export function stepToShow(
  asked: string | null,
  answers: Answers,
  hasMaker: boolean,
): Step | "preview" {
  const next = nextStep(answers, hasMaker);
  const step = STEPS.find((known) => known === asked);
  if (!step) return next;
  // From the preview, a سازنده may also change who they are.
  if (next === "preview") return step === "maker" || isAsked(step, answers, hasMaker) ? step : next;
  const hasCome = STEPS.indexOf(step) <= STEPS.indexOf(next);
  return hasCome && isAsked(step, answers, hasMaker) ? step : next;
}

/** «قدم ۲ از ۷». Nothing while one answer of a complete ساخته is being changed. */
export function progress(step: Step, answers: Answers, hasMaker: boolean) {
  if (nextStep(answers, hasMaker) === "preview") return undefined;
  // The making time belongs to the question before it, so that the count does not grow on the way.
  const numbered = STEPS.filter((each) => each !== "days" && isAsked(each, answers, hasMaker));
  return { at: numbered.indexOf(step === "days" ? "readiness" : step) + 1, of: numbered.length };
}

type Reading<T> = { value: T } | { error: string };

const LATIN = "0123456789";
/** Makes ۱۲ and ١٢ into 12, and drops the spaces and marks people put between digits. */
const plainDigits = (text: string) =>
  text
    .replace(/[۰-۹]/g, (digit) => LATIN[digit.charCodeAt(0) - 0x06f0])
    .replace(/[٠-٩]/g, (digit) => LATIN[digit.charCodeAt(0) - 0x0660])
    .replace(/[\s\u200c\u200e\u200f,٬،()-]/g, (mark) => (mark === "-" ? "-" : ""));

const readWhole = (text: string) => {
  const digits = plainDigits(text);
  return /^\d+$/.test(digits) ? Number(digits) : 0;
};

export function readBaha(text: string): Reading<number> {
  const value = readWhole(text);
  if (value < 1) return { error: "بها را با رقم و به هزار تومان بنویسید، مثلا ۳۵۰." };
  if (value > MAX_BAHA) {
    return { error: "این بها از یک میلیارد تومان بیشتر است. برای ۳۵۰ هزار تومان بنویسید ۳۵۰." };
  }
  return { value };
}

export function readDays(text: string): Reading<number> {
  const value = readWhole(text);
  if (isWhole(value, MAX_DAYS)) return { value };
  return { error: "شمار روزها را با رقم بنویسید، از ۱ تا ۳۶۵." };
}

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
