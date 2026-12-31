import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ContactMaker } from "./ContactMaker";

const open = async () => {
  const user = userEvent.setup();
  render(<ContactMaker name="نرگس" phone="0900000001" />);
  await user.click(screen.getByRole("button", { name: "تماس با سازنده" }));
  return user;
};

it("shows the number only after it is asked for, in Persian digits", async () => {
  const user = userEvent.setup();
  render(<ContactMaker name="نرگس" phone="0900000001" />);
  expect(screen.queryByText("۰۹۰۰ ۰۰۰ ۰۰۱")).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "تماس با سازنده" }));
  expect(screen.getByText("۰۹۰۰ ۰۰۰ ۰۰۱")).toBeVisible();
  expect(screen.getByText(/این شماره نمونه است/)).toBeVisible();
});

it("moves focus to the number, so that it is read out", async () => {
  await open();
  expect(document.activeElement).toHaveTextContent("شماره‌ی نرگس");
  expect(document.activeElement).toHaveTextContent("۰۹۰۰ ۰۰۰ ۰۰۱");
});

it("calls the number", async () => {
  await open();
  expect(screen.getByRole("link", { name: "زنگ بزنید" })).toHaveAttribute("href", "tel:0900000001");
});

it("copies the number and says so", async () => {
  const user = await open();
  const copy = screen.getByRole("button", { name: "رونوشت شماره" });
  await user.click(copy);
  expect(await navigator.clipboard.readText()).toBe("0900000001");
  await waitFor(() => expect(copy).toHaveAccessibleName("رونوشت شد"));
  expect(screen.getAllByRole("status").at(-1)).toHaveTextContent("رونوشت شد");
  expect(copy.querySelector("[data-icon=done]")!.closest("[data-shown]")).toHaveAttribute("data-shown", "true");
});

it("says when the browser does not allow copying, and keeps the number", async () => {
  const user = await open();
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValueOnce(new DOMException("denied"));
  await user.click(screen.getByRole("button", { name: "رونوشت شماره" }));
  expect((await screen.findByText(/رونوشت نشد/)).closest("[role=status]")).toBeVisible();
  expect(screen.getByRole("button", { name: "رونوشت شماره" })).toBeVisible();
  expect(screen.getByText("۰۹۰۰ ۰۰۰ ۰۰۱")).toBeVisible();
});

it("does not call a number that a سازنده wrote a sample", async () => {
  const user = userEvent.setup();
  render(<ContactMaker name="نسرین" phone="09123456789" />);
  await user.click(screen.getByRole("button", { name: "تماس با سازنده" }));
  expect(screen.getByText("۰۹۱۲ ۳۴۵ ۶۷۸۹")).toBeVisible();
  expect(screen.queryByText(/نمونه/)).not.toBeInTheDocument();
});

it("offers to copy again after a moment", async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  render(<ContactMaker name="نرگس" phone="0900000001" />);
  await user.click(screen.getByRole("button", { name: "تماس با سازنده" }));
  await user.click(screen.getByRole("button", { name: "رونوشت شماره" }));
  expect(await screen.findByRole("button", { name: "رونوشت شد" })).toBeVisible();
  await act(() => vi.advanceTimersByTimeAsync(2500));
  expect(screen.getByRole("button", { name: "رونوشت شماره" })).toBeVisible();
  vi.useRealTimers();
});
