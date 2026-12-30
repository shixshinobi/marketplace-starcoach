"use client";

import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { toPersianDigits } from "@/lib/format";
import { useGanjeh } from "@/lib/useGanjeh";

/** The way to گنجه‌ی من, with how many things are in it. */
export function GanjehLink() {
  const { length } = useGanjeh();
  return (
    <ButtonLink href="/ganjeh" variant="link">
      {length > 0 ? `گنجه‌ی من، ${toPersianDigits(length)} ساخته` : "گنجه‌ی من"}
    </ButtonLink>
  );
}
