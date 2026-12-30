import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Field } from "./Field";

it("keeps its label visible and tied to the input", () => {
  render(<Field label="نام ساخته" />);
  expect(screen.getByText("نام ساخته")).toBeVisible();
  expect(screen.getByLabelText("نام ساخته")).toBeInTheDocument();
});

it("reads the hint and the error with the input", () => {
  render(<Field label="نام ساخته" hint="مثلا کاسه‌ی آبی" error="نامی کوتاه بنویسید." />);
  const input = screen.getByLabelText("نام ساخته");
  expect(input).toBeInvalid();
  expect(input).toHaveAccessibleDescription("مثلا کاسه‌ی آبی نامی کوتاه بنویسید.");
});
