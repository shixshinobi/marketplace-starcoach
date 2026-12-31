import type { Metadata } from "next";
import { MyHojrehView } from "@/components/MyHojrehView/MyHojrehView";

export const metadata: Metadata = { title: "حجره‌ی من" };

export default function MyHojrehPage() {
  return <MyHojrehView />;
}
