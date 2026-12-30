import type { Metadata } from "next";
import { NotFoundMessage } from "@/components/NotFoundMessage/NotFoundMessage";

export const metadata: Metadata = { title: "صفحه پیدا نشد" };

/** For a ساخته or حجره that does not exist; the layout has the frame. */
export default function NotFound() {
  return <NotFoundMessage />;
}
