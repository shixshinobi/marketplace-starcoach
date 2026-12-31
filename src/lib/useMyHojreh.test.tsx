import { render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { beforeEach, expect, it } from "vitest";
import { Browse } from "@/components/Browse/Browse";
import { GanjehView } from "@/components/GanjehView/GanjehView";
import { HomeSections } from "@/components/HomeSections/HomeSections";
import { OwnHojrehView } from "@/components/OwnHojrehView/OwnHojrehView";
import { OwnItemView } from "@/components/OwnItemView/OwnItemView";
import { HOME } from "@/data/home";
import { ITEMS } from "@/data/items";
import { findMaker } from "@/data/makers";
import { ganjeh } from "./ganjeh";
import { myHojreh, publish } from "./myHojreh";
import { useAllItems } from "./useMyHojreh";

const put = (phone = "09123456789") =>
  myHojreh.update(() =>
    publish(
      {
        works: [],
        maker: { name: "نسرین", city: "rasht", phone },
        draft: {
          answers: {
            photo: "data:image/jpeg;base64,AA==",
            name: "کوزه‌ی نسرین",
            category: "pottery",
            baha: 350,
            readiness: "ready",
            shipping: "city",
          },
        },
      },
      { id: "my-1", publishedAt: "2026-12-31T10:00:00.000Z" },
    ),
  );

beforeEach(() => myHojreh.update(() => ({ works: [] })));

const links = () => screen.getAllByRole("link").map((link) => link.getAttribute("href"));

function List({ filters }: { filters: Parameters<typeof Browse>[0]["filters"] }) {
  return <Browse items={useAllItems(ITEMS)} filters={filters} onCity={() => {}} />;
}

it("puts the new ساخته first in the list and counts it", () => {
  put();
  render(<List filters={{}} />);
  expect(screen.getByRole("status")).toHaveTextContent("۲۵ ساخته");
  expect(links().find((href) => href?.startsWith("/items/"))).toBe("/items/my-1");
});

it("lets the filters find it where it is sent, and not elsewhere", () => {
  put();
  const { rerender } = render(<List filters={{ category: "pottery", city: "rasht" }} />);
  expect(links()).toContain("/items/my-1");
  rerender(<List filters={{ category: "pottery", city: "tabriz" }} />);
  expect(links()).not.toContain("/items/my-1");
});

it("makes it the first card of «تازه از حجره‌ها», and not a چشم‌روشنی", () => {
  put();
  render(<HomeSections items={ITEMS} picks={HOME} maker={findMaker(HOME.makerOfTheWeek)!} />);
  const first = (name: string) =>
    within(screen.getByRole("region", { name })).getAllByRole("link")[0].getAttribute("href");
  expect(first("تازه از حجره‌ها")).toBe("/items/my-1");
  expect(first("چشم‌روشنی")).not.toBe("/items/my-1");
});

it("can be kept in the گنجه", () => {
  put();
  ganjeh.toggle("my-1");
  render(<GanjehView items={ITEMS} />);
  expect(links()).toEqual(["/items/my-1"]);
  ganjeh.toggle("my-1");
});

it("has a page of its own, with the way to its حجره", () => {
  put();
  render(<OwnItemView id="my-1" items={ITEMS} />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName("کوزه‌ی نسرین");
  expect(screen.getByRole("link", { name: "حجره‌ی نسرین" })).toHaveAttribute("href", "/hojreh/mine");
});

it("has a حجره that says newcomer, and no story", () => {
  put();
  const { container } = render(<OwnHojrehView />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName("حجره‌ی نسرین");
  expect(screen.getByText("تازه‌وارد")).toBeVisible();
  expect(links()).toEqual(["/items/my-1"]);
  expect([...container.querySelectorAll("p")].filter((p) => !p.textContent)).toEqual([]);
});

it("says that a page is not found, but not before it has looked", () => {
  const pages = [<OwnItemView key="i" id="my-9" items={ITEMS} />, <OwnHojrehView key="h" />];
  for (const page of pages) {
    expect(renderToString(page)).not.toContain("پیدا نکردیم");
    const { unmount } = render(page);
    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName("این صفحه را پیدا نکردیم");
    unmount();
  }
});
