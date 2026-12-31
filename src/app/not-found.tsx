import type { Metadata } from "next";
import { AppFrame } from "@/components/AppFrame/AppFrame";
import { NotFoundMessage } from "@/components/NotFoundMessage/NotFoundMessage";

export const metadata: Metadata = { title: "صفحه پیدا نشد" };

/** For addresses outside every section; there is no layout around it, so it brings the frame. */
export default function NotFound() {
  return (
    <AppFrame>
      <NotFoundMessage />
    </AppFrame>
  );
}
