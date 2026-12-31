import type { Metadata } from "next";
import { Suspense } from "react";
import { ItemFormPage } from "@/components/ItemFormPage/ItemFormPage";
import { Opening } from "@/components/Opening/Opening";

export const metadata: Metadata = { title: "ساخته‌ی تازه" };

export default function NewItemPage() {
  return (
    <Suspense fallback={<Opening />}>
      <ItemFormPage slot="draft" />
    </Suspense>
  );
}
