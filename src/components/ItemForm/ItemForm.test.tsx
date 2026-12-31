import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { type Answers, nextStep, type Step } from "@/lib/itemForm";
import type { Introduction, Slot } from "@/lib/myHojreh";
import { sampleAnswers } from "@/lib/sampleItem";
import { shrinkPhoto } from "@/lib/shrinkPhoto";
import { ItemForm } from "./ItemForm";

vi.mock("@/lib/shrinkPhoto", () => ({ shrinkPhoto: vi.fn() }));

const jug = sampleAnswers;
const nasrin: Introduction = { name: "نسرین", city: "rasht", phone: "09123456789" };
const onFinish = vi.fn();
const latest = { answers: {} as Answers, maker: undefined as Introduction | undefined };

/** Goes on as the page does, without its address. */
function Form(start: { step: Step | "preview"; answers?: Answers; maker?: Introduction; slot?: Slot }) {
  const [state, setState] = useState({ answers: {}, ...start });
  latest.answers = state.answers;
  latest.maker = state.maker;
  const go = (answers: Answers, maker?: Introduction) =>
    setState({ ...state, answers, maker, step: nextStep(answers, maker !== undefined) });
  return (
    <ItemForm
      slot={start.slot ?? "draft"}
      step={state.step}
      answers={state.answers}
      maker={state.maker}
      hasWorks={false}
      urlOf={(step) => `?step=${step}`}
      onAnswer={(more) => go({ ...state.answers, ...more }, state.maker)}
      onMaker={(maker) => go(state.answers, maker)}
      onDescribe={(description) => setState({ ...state, answers: { ...state.answers, description } })}
      onFinish={onFinish}
    />
  );
}

const title = () => screen.getByRole("heading", { level: 2 });
const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }));

beforeEach(() => vi.clearAllMocks());

describe("the photo", () => {
  const choose = (file = new File(["x"], "jug.jpg", { type: "image/jpeg" })) =>
    userEvent.upload(screen.getByLabelText(/عکس خودتان/), file);

  it("goes on with the photo made small", async () => {
    vi.mocked(shrinkPhoto).mockResolvedValue("data:image/jpeg;base64,AA==");
    render(<Form step="photo" />);
    await choose();
    await waitFor(() => expect(title()).toHaveTextContent("نامش را چه می‌گذارید؟"));
    expect(latest.answers.photo).toBe("data:image/jpeg;base64,AA==");
    expect(title()).toHaveFocus();
  });

  it("says so when the file is not a photo it can open, and stays", async () => {
    vi.mocked(shrinkPhoto).mockRejectedValue(new Error("unreadable"));
    render(<Form step="photo" answers={{ name: "تنگ" }} />);
    await choose();
    expect(await screen.findByRole("alert")).toHaveTextContent("این فایل باز نشد. عکس دیگری انتخاب کنید.");
    expect(latest.answers).toEqual({ name: "تنگ" });
  });

  it("takes a sample photo with one tap, and has no other way past the question", async () => {
    render(<Form step="photo" />);
    expect(screen.queryByRole("button", { name: /ادامه/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getAllByRole("button", { name: /^عکس نمونه/ })[0]);
    expect(title()).toHaveTextContent("نامش را چه می‌گذارید؟");
    expect(latest.answers.photo).toMatch(/^\/photos\/.+-480\.webp$/);
  });

  it("does not drag a سازنده on who has already left the question", async () => {
    let finish = (_: string) => {};
    vi.mocked(shrinkPhoto).mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const { unmount } = render(<Form step="photo" />);
    await choose();
    unmount();
    render(<Form step="name" answers={{ photo: "/a" }} />);
    await act(async () => finish("data:image/jpeg;base64,AA=="));
    expect(latest.answers.photo).toBe("/a");
  });
});

it("shows how far along it is, in words", () => {
  render(<Form step="name" answers={{ photo: jug.photo }} />);
  expect(screen.getByText("قدم ۲ از ۷")).toBeVisible();
});

it("asks for a name when it is empty, beside the field and with focus on it", async () => {
  render(<Form step="name" answers={{ photo: jug.photo }} />);
  await press("ادامه");
  const input = screen.getByLabelText("نام ساخته");
  expect(input).toHaveFocus();
  expect(input).toHaveAccessibleDescription(/نامی کوتاه بنویسید/);
  await userEvent.type(input, "تنگ{Enter}");
  expect(title()).toHaveTextContent("در کدام دسته است؟");
});

it("goes on with one tap on a category, and shows the earlier one", async () => {
  render(<Form step="category" answers={{ photo: jug.photo, name: "تنگ", category: "decor" }} />);
  expect(screen.getByRole("button", { name: "تزئینات خانه" })).toHaveAttribute("aria-pressed", "true");
  await press("سفال");
  expect(title()).toHaveTextContent("بهای «تنگ» چند است؟");
  expect(title()).toHaveFocus();
});

describe("the بها", () => {
  const upToBaha = { photo: jug.photo, name: "تنگ", category: "pottery" } as const;

  it("says the whole amount while it is written", async () => {
    render(<Form step="baha" answers={upToBaha} />);
    await userEvent.type(screen.getByLabelText("بها به هزار تومان"), "۱۲۵۰");
    expect(screen.getByText("۱ میلیون و ۲۵۰ هزار تومان")).toBeVisible();
    await press("ادامه");
    expect(latest.answers.baha).toBe(1250);
    expect(title()).toHaveTextContent("آماده است یا به سفارش می‌سازید؟");
  });

  it("does not go on with a بها written in rials", async () => {
    render(<Form step="baha" answers={upToBaha} />);
    const input = screen.getByLabelText("بها به هزار تومان");
    await userEvent.type(input, "۳۵۰۰۰۰۰{Enter}");
    expect(input).toHaveAccessibleDescription(/برای ۳۵۰ هزار تومان بنویسید ۳۵۰/);
    expect(input).toHaveFocus();
  });

  it("can be left to a talk", async () => {
    render(<Form step="baha" answers={upToBaha} />);
    await press("با خریدار گفت‌وگو می‌کنم");
    expect(latest.answers.baha).toBe("talk");
    expect(title()).toHaveTextContent("آماده است یا به سفارش می‌سازید؟");
  });
});

it("asks a سفارشی how many days it takes, and then where it is sent", async () => {
  render(<Form step="readiness" answers={{ ...jug, readiness: undefined, shipping: undefined }} />);
  await press("به سفارش می‌سازم");
  expect(title()).toHaveTextContent("چند روزه آماده می‌شود؟");
  await press("ادامه");
  expect(screen.getByLabelText("شمار روزها")).toHaveFocus();
  await userEvent.type(screen.getByLabelText("شمار روزها"), "۱۰{Enter}");
  expect(latest.answers.makingDays).toBe(10);
  expect(title()).toHaveTextContent("به کجا می‌فرستید؟");
});

it("wants both the ingredients and the keeping time of a food", async () => {
  render(<Form step="food" answers={{ ...jug, category: "food" }} maker={nasrin} />);
  await userEvent.type(screen.getByLabelText("مواد"), "سیر، سرکه");
  await press("ادامه");
  expect(screen.getByLabelText("ماندگاری")).toBeInvalid();
  expect(screen.getByLabelText("ماندگاری")).toHaveFocus();
  expect(screen.getByLabelText("مواد")).toBeValid();
  await userEvent.type(screen.getByLabelText("ماندگاری"), "یک سال{Enter}");
  expect(latest.answers).toMatchObject({ ingredients: "سیر، سرکه", keepsFor: "یک سال" });
  expect(title()).toHaveTextContent("در ویترین چنین دیده می‌شود");
});

describe("who the سازنده is", () => {
  it("asks for what is missing, and takes the sample number with one tap", async () => {
    render(<Form step="maker" answers={jug} />);
    expect(screen.getByText(/فقط در همین مرورگر می‌ماند/)).toBeVisible();
    await press("ادامه");
    expect(screen.getByLabelText("نام شما")).toHaveFocus();
    await userEvent.type(screen.getByLabelText("نام شما"), "نسرین");
    await userEvent.selectOptions(screen.getByLabelText("شهر شما"), "رشت");
    await userEvent.type(screen.getByLabelText("شماره‌ی تماس"), "۰۹۱۲۳۴۵۶");
    await press("ادامه");
    expect(screen.getByLabelText("شماره‌ی تماس")).toHaveAccessibleDescription(/یازده رقم/);
    await press("شماره‌ی نمونه بگذار");
    await press("ادامه");
    expect(latest.maker).toEqual({ name: "نسرین", city: "rasht", phone: "0900000000" });
    expect(title()).toHaveTextContent("در ویترین چنین دیده می‌شود");
  });
});

describe("the preview", () => {
  it("shows every answer with a way to change it", () => {
    render(<Form step="preview" answers={{ ...jug, readiness: "made-to-order", makingDays: 10 }} maker={nasrin} />);
    for (const text of ["تنگ", "سفال", "۳۵۰ هزار تومان", "سفارشی، ۱۰ روزه", "به همه‌ی ایران", /نسرین، رشت/]) {
      expect(screen.getByText(text)).toBeVisible();
    }
    expect(screen.getByRole("link", { name: "عوض کردن بها" })).toHaveAttribute("href", "?step=baha");
    expect(screen.getByRole("link", { name: "عوض کردن عکس" })).toHaveAttribute("href", "?step=photo");
    expect(screen.getByRole("link", { name: "عوض کردن معرفی شما" })).toHaveAttribute("href", "?step=maker");
    expect(screen.queryByText(/^قدم/)).not.toBeInTheDocument();
  });

  it("comes straight back after one answer is changed", async () => {
    render(<Form step="baha" answers={jug} maker={nasrin} />);
    const input = screen.getByLabelText("بها به هزار تومان");
    expect(input).toHaveValue("۳۵۰");
    await userEvent.clear(input);
    await userEvent.type(input, "400{Enter}");
    expect(title()).toHaveTextContent("در ویترین چنین دیده می‌شود");
    expect(screen.getByText("۴۰۰ هزار تومان")).toBeVisible();
  });

  it("takes a description, but does not need one", async () => {
    render(<Form step="preview" answers={jug} maker={nasrin} />);
    await userEvent.type(screen.getByLabelText("توضیح ساخته (اختیاری)"), "دست‌ساز");
    expect(latest.answers.description).toBe("دست‌ساز");
    await press("گذاشتن در ویترین");
    expect(onFinish).toHaveBeenCalledOnce();
  });

  it("saves changes instead of publishing while a ساخته is being edited", () => {
    render(<Form slot={{ edit: "my-1" }} step="preview" answers={jug} maker={nasrin} />);
    expect(screen.getByRole("button", { name: "ثبت تغییرها" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "گذاشتن در ویترین" })).not.toBeInTheDocument();
  });
});

it("leads back to the question before, but not from the first or while one answer is changed", () => {
  const back = () => screen.queryByRole("link", { name: "پرسش قبل" });
  const { unmount } = render(<Form step="photo" />);
  expect(back()).toBeNull();
  unmount();
  const second = render(<Form step="shipping" answers={{ ...jug, readiness: "made-to-order", makingDays: 3, shipping: undefined }} />);
  expect(back()).toHaveAttribute("href", "?step=days");
  second.unmount();
  render(<Form step="baha" answers={jug} maker={nasrin} />);
  expect(back()).toBeNull();
});

it("does not take the second tap of a double one for an answer to the next question", async () => {
  render(<Form step="readiness" answers={{ ...jug, readiness: undefined, shipping: undefined }} />);
  fireEvent.click(screen.getByRole("button", { name: "آماده است" }), { detail: 1 });
  fireEvent.click(screen.getByRole("button", { name: "به همه‌ی ایران" }), { detail: 2 });
  expect(title()).toHaveTextContent("به کجا می‌فرستید؟");
  expect(latest.answers.shipping).toBeUndefined();
});

it("does not take a name that nobody can see, and has the error read out where focus already is", async () => {
  render(<Form step="name" answers={{ photo: jug.photo }} />);
  await userEvent.type(screen.getByLabelText("نام ساخته"), "\u200c{Enter}");
  expect(title()).toHaveTextContent("نامش را چه می‌گذارید؟");
  expect(screen.getByRole("alert")).toHaveTextContent("نامی کوتاه بنویسید");
});
