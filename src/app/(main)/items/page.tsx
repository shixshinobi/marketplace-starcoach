import type { Metadata } from "next";
import { Suspense } from "react";
import { BrowseFromAddress } from "@/components/Browse/BrowseFromAddress";
import { WovenTitle } from "@/components/WovenTitle/WovenTitle";
import { ITEMS } from "@/data/items";
import styles from "../page.module.css";

export const metadata: Metadata = {
  title: "ویترین",
  description: "همه‌ی ساخته‌های دستی و خوراک خانگی بازارچه، با صافی دسته و شهر.",
};

export default function ItemsPage() {
  return (
    <div className={styles.page}>
      <WovenTitle>ویترین بازارچه</WovenTitle>
      {/* Until the filters are read, nothing is shown that they might take away again. */}
      <Suspense>
        <BrowseFromAddress items={ITEMS} />
      </Suspense>
    </div>
  );
}
