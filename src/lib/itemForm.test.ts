import { describe, expect, it } from "vitest";
import {
  type Answers,
  nextStep,
  progress,
  readBaha,
  readDays,
  readPhone,
  stepToShow,
} from "./itemForm";

const jug: Answers = {
  photo: "/photos/x-480.webp",
  name: "تنگ",
  category: "pottery",
  baha: 350,
  readiness: "ready",
  shipping: "iran",
};

describe("the next question", () => {
  it("is the first one without an answer, in the agreed order", () => {
    const order: string[] = [];
    let answers: Answers = {};
    for (const key of ["photo", "name", "category", "baha", "readiness", "shipping"] as const) {
      order.push(nextStep(answers, true));
      answers = { ...answers, [key]: jug[key] };
    }
    expect(order).toEqual(["photo", "name", "category", "baha", "readiness", "shipping"]);
    expect(nextStep(answers, true)).toBe("preview");
  });

  it("asks a new سازنده who they are, last of all and only once", () => {
    expect(nextStep(jug, false)).toBe("maker");
    expect(nextStep(jug, true)).toBe("preview");
  });

  it("asks only a food what it is made of, and only a سفارشی how long it takes", () => {
    expect(nextStep({ ...jug, category: "food" }, true)).toBe("food");
    expect(nextStep({ ...jug, category: "food", ingredients: "سیر", keepsFor: "یک سال" }, true)).toBe("preview");
    expect(nextStep({ ...jug, readiness: "made-to-order" }, true)).toBe("days");
    expect(nextStep({ ...jug, readiness: "made-to-order", makingDays: 10 }, true)).toBe("preview");
  });

  it("takes بها با گفت‌وگو as an answer", () => {
    expect(nextStep({ ...jug, baha: "talk" }, true)).toBe("preview");
  });

  it("asks again for an answer that cannot be right", () => {
    expect(nextStep({ ...jug, name: "  " }, true)).toBe("name");
    expect(nextStep({ ...jug, category: "cars" as never }, true)).toBe("category");
    expect(nextStep({ ...jug, baha: -5 }, true)).toBe("baha");
  });
});

describe("the question an address asks for", () => {
  it("is shown when its turn has come, also to change its answer", () => {
    expect(stepToShow("name", { photo: jug.photo }, true)).toBe("name");
    expect(stepToShow("photo", { photo: jug.photo }, true)).toBe("photo");
    expect(stepToShow("baha", jug, true)).toBe("baha");
    expect(stepToShow("maker", jug, true)).toBe("maker");
  });

  it("gives way to the first unanswered one when it is too early, unknown or not needed", () => {
    expect(stepToShow("shipping", { photo: jug.photo }, true)).toBe("name");
    expect(stepToShow("preview", { photo: jug.photo }, true)).toBe("name");
    expect(stepToShow("maker", {}, true)).toBe("photo");
    expect(stepToShow("nonsense", jug, true)).toBe("preview");
    expect(stepToShow(null, {}, false)).toBe("photo");
    expect(stepToShow("food", jug, true)).toBe("preview");
    expect(stepToShow("days", jug, true)).toBe("preview");
  });
});

describe("how far along", () => {
  it("counts six questions, one more for a food and one more for a new سازنده", () => {
    expect(progress("name", { photo: jug.photo }, true)).toEqual({ at: 2, of: 6 });
    expect(progress("name", { photo: jug.photo }, false)).toEqual({ at: 2, of: 7 });
    const pickle: Answers = { ...jug, category: "food" };
    expect(progress("food", pickle, false)).toEqual({ at: 7, of: 8 });
    expect(progress("maker", jug, false)).toEqual({ at: 7, of: 7 });
  });

  it("keeps the making time under the number of its own question", () => {
    const rug: Answers = { ...jug, readiness: "made-to-order", shipping: undefined };
    expect(progress("readiness", rug, true)).toEqual({ at: 5, of: 6 });
    expect(progress("days", rug, true)).toEqual({ at: 5, of: 6 });
    expect(progress("shipping", rug, true)).toEqual({ at: 6, of: 6 });
  });

  it("is not told while one answer of a complete ساخته is being changed", () => {
    expect(progress("baha", jug, true)).toBeUndefined();
  });
});

describe("بها", () => {
  it.each([
    ["350", 350],
    ["۳۵۰", 350],
    ["٣٥٠", 350],
    [" ۱٬۲۵۰ ", 1250],
    ["1,250", 1250],
    ["۱۰۰۰۰۰۰", 1_000_000],
  ])("reads %s", (text, value) => expect(readBaha(text)).toEqual({ value }));

  it.each(["", "صد", "0", "-5", "12.5"])("asks for a number instead of «%s»", (text) => {
    expect(readBaha(text)).toEqual({ error: expect.stringContaining("به هزار تومان بنویسید") });
  });

  it("notices a بها written in rials", () => {
    expect(readBaha("۳۵۰۰۰۰۰")).toEqual({ error: expect.stringContaining("یک میلیارد") });
  });
});

it("reads the days it takes, from 1 to 365", () => {
  expect(readDays("۱۰")).toEqual({ value: 10 });
  for (const text of ["", "0", "۴۰۰", "ده"]) expect(readDays(text)).toHaveProperty("error");
});

describe("the phone number", () => {
  it.each([
    ["09123456789", "09123456789"],
    ["۰۹۱۲ ۳۴۵ ۶۷۸۹", "09123456789"],
    ["+98 912-345-6789", "09123456789"],
    ["0098 912 345 6789", "09123456789"],
    ["۰۹۰۰ ۰۰۰ ۰۰۰", "0900000000"],
  ])("reads %s", (text, value) => expect(readPhone(text)).toEqual({ value }));

  it.each(["", "09123456", "0912345678", "02112345678", "سلام"])("does not take «%s»", (text) => {
    expect(readPhone(text)).toEqual({ error: expect.stringContaining("یازده رقم") });
  });
});
