import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon/ComingSoon";

export const metadata: Metadata = { title: "پیام‌ها" };

export default function MessagesPage() {
  return (
    <ComingSoon
      pose="mahrokh-hello"
      title="گفت‌وگوهای شما با هنرمندان"
      text="هر پرسشی که از سازنده‌ای بپرسید، پاسخش را همین‌جا می‌بینید."
    />
  );
}
