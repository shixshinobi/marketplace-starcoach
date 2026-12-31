import type { Metadata } from "next";
import { Suspense } from "react";
import { ItemFormPage } from "@/components/ItemFormPage/ItemFormPage";
import { Opening } from "@/components/Opening/Opening";

export const metadata: Metadata = { title: "ویرایش ساخته" };

export default function EditItemPage() {
  return (
    <Suspense fallback={<Opening />}>
      <ItemFormPage isNew={false} />
    </Suspense>
  );
}
