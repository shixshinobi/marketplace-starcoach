import type { Metadata } from "next";
import { GanjehView } from "@/components/GanjehView/GanjehView";
import { WovenTitle } from "@/components/WovenTitle/WovenTitle";
import { ITEMS } from "@/data/items";
import styles from "../page.module.css";

export const metadata: Metadata = { title: "گنجه‌ی من" };

export default function GanjehPage() {
  return (
    <div className={styles.page}>
      <WovenTitle>گنجه‌ی من</WovenTitle>
      <GanjehView items={ITEMS} />
    </div>
  );
}
