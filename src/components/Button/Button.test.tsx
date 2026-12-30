import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Button } from "./Button";

it("runs its action when pressed", async () => {
  const onClick = vi.fn();
  render(<Button onClick={onClick}>بفرست</Button>);
  await userEvent.click(screen.getByRole("button", { name: "بفرست" }));
  expect(onClick).toHaveBeenCalledOnce();
});

it("does not repeat the action while busy, and says that it is busy", async () => {
  const onClick = vi.fn();
  render(
    <Button busy onClick={onClick}>
      بفرست
    </Button>,
  );
  const button = screen.getByRole("button", { name: /بفرست/ });
  await userEvent.click(button);
  expect(onClick).not.toHaveBeenCalled();
  expect(button).toHaveAttribute("aria-busy", "true");
  expect(screen.getByRole("status")).toHaveTextContent("در حال انجام");
});

it("does not submit its form again while busy", async () => {
  const onSubmit = vi.fn((event: { preventDefault(): void }) => event.preventDefault());
  render(
    <form onSubmit={onSubmit}>
      <Button type="submit" busy>
        بفرست
      </Button>
    </form>,
  );
  await userEvent.click(screen.getByRole("button", { name: /بفرست/ }));
  expect(onSubmit).not.toHaveBeenCalled();
});

it("does nothing when disabled", async () => {
  const onClick = vi.fn();
  render(
    <Button disabled onClick={onClick}>
      بفرست
    </Button>,
  );
  await userEvent.click(screen.getByRole("button", { name: "بفرست" }));
  expect(onClick).not.toHaveBeenCalled();
});
