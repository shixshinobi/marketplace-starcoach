import type { Metadata } from "next";
import { CreditList } from "@/components/CreditList/CreditList";
import { WovenTitle } from "@/components/WovenTitle/WovenTitle";
import { ITEMS } from "@/data/items";
import { SAMPLE_PHOTOS } from "@/data/samplePhotos";
import styles from "../page.module.css";

export const metadata: Metadata = { title: "عکس‌ها از کیست؟" };

export default function PhotoCreditsPage() {
  return (
    <div className={styles.page}>
      <WovenTitle>عکس‌ها از کیست؟</WovenTitle>
      <p>
        سازنده‌ها، ساخته‌ها، بهاها، امتیازها و شماره‌های این بازارچه نمونه‌اند. عکس‌ها را این
        عکاس‌ها با مجوز آزاد در اختیار همه گذاشته‌اند و ما هر کدام را بریده و کوچک کرده‌ایم.
      </p>
      <CreditList photos={[...ITEMS, ...SAMPLE_PHOTOS]} />
    </div>
  );
}
