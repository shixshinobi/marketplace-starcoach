import type { Metadata } from "next";
import { GuideMessage } from "@/components/GuideMessage/GuideMessage";

export const metadata: Metadata = { title: "حجره‌ی من" };

export default function MyHojrehPage() {
  return (
    <GuideMessage
      pose="karim-hello"
      title="هنرتان را به بازارچه بیاورید"
      text="حجره‌ی شما با نخستین ساخته‌ای که در ویترین می‌گذارید برپا می‌شود."
    />
  );
}
