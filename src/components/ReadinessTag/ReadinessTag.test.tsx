import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ReadinessTag } from "./ReadinessTag";

it("names the state in words", () => {
  render(
    <>
      <ReadinessTag readiness="ready" />
      <ReadinessTag readiness="made-to-order" />
    </>,
  );
  expect(screen.getByText("آماده")).toBeInTheDocument();
  expect(screen.getByText("سفارشی")).toBeInTheDocument();
});
