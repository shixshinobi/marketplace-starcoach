import type { Metadata } from "next";
import { GuideMessage } from "@/components/GuideMessage/GuideMessage";

export const metadata: Metadata = { title: "پیام‌ها" };

export default function MessagesPage() {
  return (
    <GuideMessage
      pose="mahrokh-hello"
      title="گفت‌وگوهای شما با سازندگان"
      text="گفت‌وگو با سازندگان به‌زودی این‌جا می‌آید. تا آن روز، در صفحه‌ی هر ساخته «تماس با سازنده» را بزنید."
    />
  );
}
