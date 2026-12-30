import type { Metadata } from "next";
import { GuideMessage } from "@/components/GuideMessage/GuideMessage";

export const metadata: Metadata = { title: "پیام‌ها" };

export default function MessagesPage() {
  return (
    <GuideMessage
      pose="mahrokh-hello"
      title="گفت‌وگوهای شما با سازندگان"
      text="هر پرسشی که از سازنده‌ای بپرسید، پاسخش را همین‌جا می‌بینید."
    />
  );
}
