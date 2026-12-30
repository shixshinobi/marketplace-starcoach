import type { Metadata } from "next";
import Link from "next/link";
import { AppFrame } from "@/components/AppFrame/AppFrame";
import { GuideMessage } from "@/components/GuideMessage/GuideMessage";
import styles from "./not-found.module.css";

export const metadata: Metadata = { title: "صفحه پیدا نشد" };

export default function NotFound() {
  return (
    <AppFrame>
      <GuideMessage
        pose="mahrokh-chest"
        title="این صفحه را پیدا نکردیم"
        text="شاید نشانی آن عوض شده باشد. از بازارچه دوباره آغاز کنید."
      >
        <Link href="/" className={styles.wayOn}>
          رفتن به بازارچه
        </Link>
      </GuideMessage>
    </AppFrame>
  );
}
