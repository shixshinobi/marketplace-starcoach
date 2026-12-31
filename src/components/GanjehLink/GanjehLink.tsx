"use client";

import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { ChestIcon } from "@/components/ChestIcon/ChestIcon";
import { toPersianDigits } from "@/lib/format";
import type { Item } from "@/lib/item";
import { useSavedItems } from "@/lib/useGanjeh";

/** The way to گنجه‌ی من, with how many things are in it. */
export function GanjehLink({ items }: { items: readonly Item[] }) {
  const count = useSavedItems(items)?.length;
  return (
    <ButtonLink href="/ganjeh" variant="link">
      <ChestIcon isFull={Boolean(count)} />
      {count ? `گنجه‌ی من، ${toPersianDigits(count)} ساخته` : "گنجه‌ی من"}
    </ButtonLink>
  );
}
