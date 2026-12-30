import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef, useState } from "react";
import { expect, it } from "vitest";
import { Field } from "./Field";

function NameForm() {
  const [error, setError] = useState<string>();
  const input = useRef<HTMLInputElement>(null);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (input.current?.value) return setError(undefined);
        setError("نامی کوتاه بنویسید تا خریدار آن را پیدا کند.");
        input.current?.focus();
      }}
    >
      <Field ref={input} label="نام ساخته" hint="مثلا کاسه‌ی آبی" error={error} />
      <button>ادامه</button>
    </form>
  );
}

it("keeps its label visible and tied to the input", () => {
  render(<Field label="نام ساخته" />);
  expect(screen.getByText("نام ساخته")).toBeVisible();
  expect(screen.getByLabelText("نام ساخته")).toBeInTheDocument();
});

it("explains the problem next to the field and takes focus there", async () => {
  render(<NameForm />);
  await userEvent.click(screen.getByRole("button", { name: "ادامه" }));
  const input = screen.getByLabelText("نام ساخته");
  expect(input).toHaveFocus();
  expect(input).toBeInvalid();
  expect(input).toHaveAccessibleDescription(/نامی کوتاه بنویسید/);
});

it("clears the error once the field is filled", async () => {
  render(<NameForm />);
  await userEvent.click(screen.getByRole("button", { name: "ادامه" }));
  await userEvent.type(screen.getByLabelText("نام ساخته"), "کاسه");
  await userEvent.click(screen.getByRole("button", { name: "ادامه" }));
  expect(screen.getByLabelText("نام ساخته")).toBeValid();
  expect(screen.queryByText(/نامی کوتاه بنویسید/)).not.toBeInTheDocument();
});
