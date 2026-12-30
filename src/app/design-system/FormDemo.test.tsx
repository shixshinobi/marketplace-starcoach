import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { FormDemo } from "./FormDemo";

const press = () => userEvent.click(screen.getByRole("button", { name: "ادامه" }));

it("explains the problem next to an empty field and takes focus there", async () => {
  render(<FormDemo />);
  await press();
  const input = screen.getByLabelText("نام ساخته");
  expect(input).toHaveFocus();
  expect(input).toBeInvalid();
  expect(input).toHaveAccessibleDescription(/نامی کوتاه بنویسید/);
});

it("treats a name of only spaces as empty", async () => {
  render(<FormDemo />);
  await userEvent.type(screen.getByLabelText("نام ساخته"), "   ");
  await press();
  expect(screen.getByLabelText("نام ساخته")).toBeInvalid();
});

it("clears the error once the field is filled", async () => {
  render(<FormDemo />);
  await press();
  await userEvent.type(screen.getByLabelText("نام ساخته"), "کاسه");
  await press();
  expect(screen.getByLabelText("نام ساخته")).toBeValid();
  expect(screen.queryByText(/نامی کوتاه بنویسید/)).not.toBeInTheDocument();
});
