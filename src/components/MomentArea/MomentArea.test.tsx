import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it } from "vitest";
import { MomentArea } from "./MomentArea";

function Question() {
  const [asked, setAsked] = useState(false);
  return (
    <>
      <button>بیرون</button>
      {asked ? (
        <MomentArea moment="who" title="پیشکش برای کیست؟">
          <button>مادر</button>
        </MomentArea>
      ) : (
        <MomentArea moment="start" title="به دنبال چه هستید؟">
          <button onClick={() => setAsked(true)}>پیشکشی برای عزیزی</button>
        </MomentArea>
      )}
    </>
  );
}

it("leaves focus alone when the page opens", () => {
  render(<Question />);
  expect(document.body).toHaveFocus();
});

it("moves keyboard focus to the new title after an answer", async () => {
  render(<Question />);
  await userEvent.tab();
  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  expect(screen.getByRole("heading", { name: "پیشکش برای کیست؟" })).toHaveFocus();
  expect(screen.queryByText("به دنبال چه هستید؟")).not.toBeInTheDocument();
  await userEvent.tab();
  expect(screen.getByRole("button", { name: "مادر" })).toHaveFocus();
});

it("does not steal focus when the moment changes while the user is elsewhere", async () => {
  const { rerender } = render(
    <>
      <button>بیرون</button>
      <MomentArea moment="a" title="یک" />
    </>,
  );
  await userEvent.click(screen.getByRole("button", { name: "بیرون" }));
  rerender(
    <>
      <button>بیرون</button>
      <MomentArea moment="b" title="دو" />
    </>,
  );
  expect(screen.getByRole("button", { name: "بیرون" })).toHaveFocus();
});
