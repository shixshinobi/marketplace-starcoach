import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon/ComingSoon";

export const metadata: Metadata = { title: "حجره‌ی من" };

export default function MyHojrehPage() {
  return (
    <ComingSoon
      pose="karim-hello"
      title="هنرتان را به بازارچه بیاورید"
      text="حجره‌ی شما با نخستین ساخته‌ای که در ویترین می‌گذارید برپا می‌شود."
    />
  );
}
